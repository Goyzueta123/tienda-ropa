const { sequelize, Usuario, Venta, DetalleVenta, Producto } = require('./index');

const VentaModel = {
    obtenerTodas(idUsuario) {
        const where = {};
        if (idUsuario !== null) where.id_usuario = idUsuario;
        return Venta.findAll({
            attributes: ['id', 'fecha', 'total', 'estado'],
            where,
            include: [{ model: Usuario, as: 'usuario', attributes: ['nombre', 'apellido'] }],
            order: [['id', 'DESC']]
        });
    },

    obtenerPorId(id, idUsuario) {
        const where = { id };
        if (idUsuario !== null) where.id_usuario = idUsuario;
        return Venta.findOne({
            where,
            include: [{
                model: DetalleVenta,
                as: 'detalles',
                attributes: ['id', 'cantidad', 'precio_unitario', 'subtotal'],
                include: [{ model: Producto, as: 'producto', attributes: ['nombre'] }]
            }]
        });
    },

    usuarioActivo(id) {
        return Usuario.findOne({ where: { id, estado: 1 }, attributes: ['id'] });
    },

    registrar(idUsuario, productos) {
        return sequelize.transaction(async transaction => {
            const detalles = [];
            let totalCentavos = 0;

            for (const item of productos) {
                const idProducto = Number(item.id_producto);
                const cantidad = Number(item.cantidad);
                const producto = await Producto.findOne({
                    where: { id: idProducto, estado: 1 },
                    transaction,
                    lock: transaction.LOCK.UPDATE
                });

                if (!producto) {
                    const error = new Error(`El producto con ID ${idProducto} no existe o está inactivo`);
                    error.statusCode = 400;
                    throw error;
                }
                if (Number(producto.stock) < cantidad) {
                    const error = new Error(
                        `Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}`
                    );
                    error.statusCode = 400;
                    throw error;
                }

                const precioCentavos = Math.round(Number(producto.precio) * 100);
                const subtotalCentavos = precioCentavos * cantidad;
                totalCentavos += subtotalCentavos;
                detalles.push({
                    producto,
                    id_producto: producto.id,
                    cantidad,
                    precio_unitario: (precioCentavos / 100).toFixed(2),
                    subtotal: (subtotalCentavos / 100).toFixed(2)
                });
            }

            const venta = await Venta.create({
                id_usuario: idUsuario,
                total: (totalCentavos / 100).toFixed(2),
                estado: 'COMPLETADA'
            }, { transaction });

            for (const detalle of detalles) {
                await detalle.producto.update({
                    stock: Number(detalle.producto.stock) - detalle.cantidad
                }, { transaction });
            }

            await DetalleVenta.bulkCreate(detalles.map(({
                id_producto,
                cantidad,
                precio_unitario,
                subtotal
            }) => ({
                id_venta: venta.id,
                id_producto,
                cantidad,
                precio_unitario,
                subtotal
            })), { transaction });

            return { id: venta.id, total: totalCentavos / 100 };
        });
    }
};

module.exports = VentaModel;
