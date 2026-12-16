const ProductoModel = require('../models/producto.model');

function soloAdministrador(req, res, next) {
    if (!req.usuario || Number(req.usuario.id_rol) !== 1) {
        return res.status(403).json({
            mensaje: 'Acceso denegado. Solo el administrador puede modificar productos.'
        });
    }
    next();
}

async function listar(req, res) {
    try {
        const productos = await ProductoModel.obtenerActivos();
        res.json(productos.map(producto => ({
            ...producto.get(),
            categoria: producto.categoria ? producto.categoria.nombre : null
        })));
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener productos' });
    }
}

async function crear(req, res) {
    const { nombre, descripcion, precio, stock, talla, color, id_categoria } = req.body;

    if (!nombre || !String(nombre).trim()) {
        return res.status(400).json({ mensaje: 'El nombre es obligatorio' });
    }
    if (
        precio === undefined ||
        Number(precio) <= 0 ||
        !Number.isFinite(Number(precio))
    ) {
        return res.status(400).json({ mensaje: 'El precio debe ser mayor que cero' });
    }
    if (
        stock === undefined ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0
    ) {
        return res.status(400).json({
            mensaje: 'El stock debe ser un entero igual o mayor que cero'
        });
    }
    if (!Number.isInteger(Number(id_categoria)) || Number(id_categoria) <= 0) {
        return res.status(400).json({ mensaje: 'Selecciona una categoría válida' });
    }

    try {
        const producto = await ProductoModel.crear({
            nombre: String(nombre).trim(),
            descripcion: descripcion || null,
            precio: Number(precio),
            stock: Number(stock),
            talla: talla || null,
            color: color || null,
            id_categoria: Number(id_categoria)
        });
        res.status(201).json({
            mensaje: 'Producto registrado correctamente',
            id: producto.id
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'No se pudo registrar el producto' });
    }
}

async function actualizar(req, res) {
    const id = Number(req.params.id);
    const { nombre, descripcion, precio, stock, talla, color, id_categoria } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ mensaje: 'ID inválido' });
    }
    if (
        !nombre ||
        !String(nombre).trim() ||
        Number(precio) <= 0 ||
        !Number.isFinite(Number(precio)) ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0 ||
        !Number.isInteger(Number(id_categoria)) ||
        Number(id_categoria) <= 0
    ) {
        return res.status(400).json({
            mensaje: 'Revisa nombre, precio, stock y categoría'
        });
    }

    try {
        const producto = await ProductoModel.actualizar(id, {
            nombre: String(nombre).trim(),
            descripcion: descripcion || null,
            precio: Number(precio),
            stock: Number(stock),
            talla: talla || null,
            color: color || null,
            id_categoria: Number(id_categoria)
        });
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        res.json({ mensaje: 'Producto actualizado correctamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'No se pudo actualizar el producto' });
    }
}

async function desactivar(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ mensaje: 'ID inválido' });
    }

    try {
        const [cantidadActualizada] = await ProductoModel.desactivar(id);
        if (!cantidadActualizada) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado o ya desactivado'
            });
        }
        res.json({ mensaje: 'Producto desactivado correctamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'No se pudo desactivar el producto' });
    }
}

module.exports = { soloAdministrador, listar, crear, actualizar, desactivar };
