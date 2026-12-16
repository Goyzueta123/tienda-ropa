const express = require('express');
const router = express.Router();
const registrosController = require('../controllers/registros.controller');

/**
 * @swagger
 * tags:
 *   name: Registros
 *   description: Registro y consulta de actividad del sistema
 */

/**
 * @swagger
 * /registros:
 *   get:
 *     summary: Consultar todos los registros de actividad
 *     tags: [Registros]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de registros de actividad
 *       403:
 *         description: Acceso denegado, solo administrador
 *       500:
 *         description: Error al consultar los registros
 */

/**
 * @swagger
 * /registros:
 *   post:
 *     summary: Registrar una actividad del usuario autenticado
 *     tags: [Registros]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - evento
 *             properties:
 *               evento:
 *                 type: string
 *                 example: Inicio de sesión
 *     responses:
 *       201:
 *         description: Actividad registrada correctamente
 *       400:
 *         description: El evento es obligatorio
 *       401:
 *         description: Usuario no válido o no autenticado
 *       500:
 *         description: Error al guardar la actividad
 */

router.get('/', registrosController.soloAdministrador, registrosController.listar);
router.post('/', registrosController.crear);

module.exports = router;
