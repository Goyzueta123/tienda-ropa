const { Categoria } = require('./index');

const CategoriaModel = {
    obtenerActivas() {
        return Categoria.findAll({
            attributes: ['id', 'nombre', 'descripcion'],
            where: { estado: 1 },
            order: [['nombre', 'ASC']]
        });
    },

    crear(nombre, descripcion) {
        return Categoria.create({
            nombre,
            descripcion: descripcion || '',
            estado: 1
        });
    },

    async actualizar(id, nombre, descripcion) {
        const categoria = await Categoria.findOne({ where: { id, estado: 1 } });
        if (!categoria) {
            return null;
        }
        return categoria.update({ nombre, descripcion: descripcion || '' });
    },

    desactivar(id) {
        return Categoria.update(
            { estado: 0 },
            { where: { id, estado: 1 } }
        );
    }
};

module.exports = CategoriaModel;
