const VentaModel = require('../models/venta.model');

async function listar(req, res) {
    try {
        const idUsuario = Number(req.usuario.id_rol) === 1 ? null : req.usuario.id;
        const ventas = await VentaModel.obtenerTodas(idUsuario);
        res.json(ventas.map(venta => ({
            ...venta.get(),
            nombre: venta.usuario ? venta.usuario.nombre : null,
            apellido: venta.usuario ? venta.usuario.apellido : null
        })));
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener las ventas' });
    }
}

async function obtenerPorId(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ mensaje: 'ID de venta inválido' });
        }

        const idUsuario = Number(req.usuario.id_rol) === 1 ? null : req.usuario.id;
        const venta = await VentaModel.obtenerPorId(id, idUsuario);
        if (!venta) {
            return res.status(404).json({ mensaje: 'Venta no encontrada' });
        }
        const ventaData = venta.get();
        delete ventaData.detalles;
        delete ventaData.usuario;
        res.json({
            venta: ventaData,
            productos: venta.detalles.map(detalle => ({
                ...detalle.get(),
                producto: detalle.producto ? detalle.producto.nombre : null
            }))
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al consultar la venta' });
    }
}

async function crear(req, res) {
    const idUsuario = Number(req.usuario.id);
    const { productos } = req.body;
    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
        return res.status(401).json({
            mensaje: 'Usuario no válido. Inicia sesión nuevamente.'
        });
    }
    if (!Array.isArray(productos) || productos.length === 0) {
        return res.status(400).json({ mensaje: 'Debes agregar productos a la venta' });
    }

    const ids = productos.map(producto => Number(producto.id_producto));
    if (
        ids.some(id => !Number.isInteger(id) || id <= 0) ||
        new Set(ids).size !== ids.length ||
        productos.some(producto =>
            !Number.isInteger(Number(producto.cantidad)) ||
            Number(producto.cantidad) <= 0
        )
    ) {
        return res.status(400).json({
            mensaje: 'Revisa los productos y las cantidades'
        });
    }

    try {
        const usuario = await VentaModel.usuarioActivo(idUsuario);
        if (!usuario) {
            return res.status(401).json({
                mensaje: 'El usuario no existe o está inactivo'
            });
        }
        const ventaCreada = await VentaModel.registrar(idUsuario, productos);
        res.status(201).json({
            mensaje: 'Venta registrada correctamente',
            id_venta: ventaCreada.id,
            total: ventaCreada.total
        });
    } catch (error) {
        console.error(error);
        res.status(error.statusCode || 500).json({
            mensaje: error.message || 'Error al registrar la venta'
        });
    }
}

module.exports = { listar, obtenerPorId, crear };
