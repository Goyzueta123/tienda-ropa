const express = require('express');
const router = express.Router();
const ventasController = require('../controllers/ventas.controller');

/**
 * @swagger
 * tags:
 *   name: Ventas
 *   description: Gestión de ventas de la tienda
 */

/**
 * @swagger
 * /ventas:
 *   get:
 *     summary: Listar ventas
 *     description: El administrador consulta todas las ventas y el vendedor solamente las propias.
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de ventas obtenida correctamente
 *       500:
 *         description: Error al obtener las ventas
 */

/**
 * @swagger
 * /ventas/{id}:
 *   get:
 *     summary: Consultar una venta y sus productos
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la venta
 *     responses:
 *       200:
 *         description: Venta y sus productos obtenidos correctamente
 *       400:
 *         description: ID de venta inválido
 *       404:
 *         description: Venta no encontrada
 *       500:
 *         description: Error al consultar la venta
 */

/**
 * @swagger
 * /ventas:
 *   post:
 *     summary: Registrar una venta
 *     description: Registra una venta, guarda sus detalles y descuenta las cantidades del stock.
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productos
 *             properties:
 *               productos:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - id_producto
 *                     - cantidad
 *                   properties:
 *                     id_producto:
 *                       type: integer
 *                       example: 1
 *                     cantidad:
 *                       type: integer
 *                       example: 2
 *     responses:
 *       201:
 *         description: Venta registrada correctamente
 *       400:
 *         description: Datos inválidos o stock insuficiente
 *       401:
 *         description: Usuario no válido
 *       500:
 *         description: Error al registrar la venta
 */

router.get('/', ventasController.listar);
router.get('/:id', ventasController.obtenerPorId);
router.post('/', ventasController.crear);

module.exports = router;
