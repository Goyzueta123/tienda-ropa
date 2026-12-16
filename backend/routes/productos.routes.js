const express = require('express');
const router = express.Router();
const productosController = require('../controllers/productos.controller');

/**
 * @swagger
 * tags:
 *   name: Productos
 *   description: Gestión de productos de la tienda
 */

/**
 * @swagger
 * /productos:
 *   get:
 *     summary: Listar productos activos
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de productos obtenida correctamente
 *       500:
 *         description: Error al obtener productos
 */

/**
 * @swagger
 * /productos:
 *   post:
 *     summary: Registrar un producto
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - precio
 *               - stock
 *               - id_categoria
 *             properties:
 *               nombre:
 *                 type: string
 *               descripcion:
 *                 type: string
 *               precio:
 *                 type: number
 *               stock:
 *                 type: integer
 *               talla:
 *                 type: string
 *               color:
 *                 type: string
 *               id_categoria:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Producto registrado correctamente
 *       400:
 *         description: Datos inválidos
 *       403:
 *         description: Acceso denegado
 *       500:
 *         description: Error al registrar producto
 */

/**
 * @swagger
 * /productos/{id}:
 *   put:
 *     summary: Actualizar un producto
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - precio
 *               - stock
 *               - id_categoria
 *             properties:
 *               nombre:
 *                 type: string
 *               descripcion:
 *                 type: string
 *               precio:
 *                 type: number
 *               stock:
 *                 type: integer
 *               talla:
 *                 type: string
 *               color:
 *                 type: string
 *               id_categoria:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Producto actualizado
 *       400:
 *         description: Datos inválidos
 *       403:
 *         description: Acceso denegado
 *       404:
 *         description: Producto no encontrado
 */

/**
 * @swagger
 * /productos/{id}:
 *   delete:
 *     summary: Desactivar un producto (eliminación lógica)
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     responses:
 *       200:
 *         description: Producto desactivado correctamente
 *       403:
 *         description: Acceso denegado
 *       404:
 *         description: Producto no encontrado
 */

router.get('/', productosController.listar);
router.use(productosController.soloAdministrador);
router.post('/', productosController.crear);
router.put('/:id', productosController.actualizar);
router.delete('/:id', productosController.desactivar);

module.exports = router;
