const { Producto, Categoria } = require('./index');

const ProductoModel = {
    obtenerActivos() {
        return Producto.findAll({
            where: { estado: 1 },
            include: [{ model: Categoria, as: 'categoria', attributes: ['nombre'] }],
            order: [['id', 'DESC']]
        });
    },

    crear(datos) {
        return Producto.create({ ...datos, estado: 1 });
    },

    async actualizar(id, datos) {
        const producto = await Producto.findOne({ where: { id, estado: 1 } });
        if (!producto) return null;
        return producto.update(datos);
    },

    desactivar(id) {
        return Producto.update({ estado: 0 }, { where: { id, estado: 1 } });
    }
};

module.exports = ProductoModel;
