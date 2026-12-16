
const express = require('express');
const router = express.Router();
const categoriasController = require('../controllers/categorias.controller');

/**
 * @swagger
 * tags:
 *   name: Categorías
 *   description: Gestión de categorías de la tienda
 */

/**
 * @swagger
 * /categorias:
 *   get:
 *     summary: Listar categorías activas
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de categorías obtenida correctamente
 *       500:
 *         description: Error al obtener categorías
 */
router.get('/', categoriasController.listar);

// Las demás operaciones requieren administrador
router.use(categoriasController.soloAdministrador);

/**
 * @swagger
 * /categorias:
 *   post:
 *     summary: Registrar una categoría
 *     tags: [Categorías]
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
 *             properties:
 *               nombre:
 *                 type: string
 *               descripcion:
 *                 type: string
 *     responses:
 *       201:
 *         description: Categoría registrada correctamente
 *       400:
 *         description: El nombre es obligatorio
 *       403:
 *         description: Acceso denegado
 *       500:
 *         description: Error al registrar categoría
 */
router.post('/', categoriasController.crear);

/**
 * @swagger
 * /categorias/{id}:
 *   put:
 *     summary: Actualizar una categoría
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la categoría
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *             properties:
 *               nombre:
 *                 type: string
 *               descripcion:
 *                 type: string
 *     responses:
 *       200:
 *         description: Categoría actualizada correctamente
 *       400:
 *         description: Datos inválidos
 *       403:
 *         description: Acceso denegado
 *       404:
 *         description: Categoría no encontrada
 *       500:
 *         description: Error al editar categoría
 */
router.put('/:id', categoriasController.actualizar);

/**
 * @swagger
 * /categorias/{id}:
 *   delete:
 *     summary: Desactivar una categoría (baja lógica)
 *     tags: [Categorías]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la categoría
 *     responses:
 *       200:
 *         description: Categoría eliminada correctamente
 *       400:
 *         description: ID inválido
 *       403:
 *         description: Acceso denegado
 *       404:
 *         description: Categoría no encontrada
 *       500:
 *         description: Error al eliminar categoría
 */
router.delete('/:id', categoriasController.desactivar);

module.exports = router;
