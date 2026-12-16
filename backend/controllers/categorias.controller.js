const CategoriaModel = require('../models/categoria.model');

function soloAdministrador(req, res, next) {
    if (!req.usuario || Number(req.usuario.id_rol) !== 1) {
        return res.status(403).json({
            mensaje: 'Acceso denegado. Solo el administrador puede modificar categorías.'
        });
    }

    next();
}

async function listar(req, res) {
    try {
        res.json(await CategoriaModel.obtenerActivas());
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener categorías' });
    }
}

async function crear(req, res) {
    const { nombre, descripcion } = req.body;

    if (!nombre || !String(nombre).trim()) {
        return res.status(400).json({
            mensaje: 'El nombre es obligatorio'
        });
    }

    try {
        const categoria = await CategoriaModel.crear(String(nombre).trim(), descripcion);
        res.status(201).json({
            mensaje: 'Categoría registrada correctamente',
            id: categoria.id
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al registrar categoría' });
    }
}

async function actualizar(req, res) {
    const { nombre, descripcion } = req.body;
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            mensaje: 'ID de categoría inválido'
        });
    }

    if (!nombre || !String(nombre).trim()) {
        return res.status(400).json({
            mensaje: 'El nombre es obligatorio'
        });
    }

    try {
        const categoria = await CategoriaModel.actualizar(
            id,
            String(nombre).trim(),
            descripcion
        );
        if (!categoria) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        res.json({
            mensaje: 'Categoría actualizada correctamente'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al editar categoría' });
    }
}

async function desactivar(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            mensaje: 'ID de categoría inválido'
        });
    }

    try {
        const [cantidadActualizada] = await CategoriaModel.desactivar(id);
        if (cantidadActualizada === 0) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        res.json({
            mensaje: 'Categoría eliminada correctamente'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al eliminar categoría' });
    }
}

module.exports = {
    soloAdministrador,
    listar,
    crear,
    actualizar,
    desactivar
};
