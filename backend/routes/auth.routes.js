const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const verificarToken = require('../middlewares/auth.middleware');

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     tags: [Autenticación]
 *     description: Requiere un reto CAPTCHA vigente obtenido en /auth/captcha.
 */

/**
 * @swagger
 * /auth/recuperar-password:
 *   post:
 *     summary: Solicitar código de recuperación
 *     tags: [Autenticación]
 */

/**
 * @swagger
 * /auth/restablecer-password:
 *   post:
 *     summary: Restablecer contraseña con código
 *     tags: [Autenticación]
 */

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Registrar cierre de sesión
 *     tags: [Autenticación]
 */

router.get('/captcha', authController.generarCaptcha);
router.get('/me', verificarToken, authController.obtenerSesion);
router.post('/login', authController.iniciarSesion);
router.post('/recuperar-password', authController.solicitarRecuperacion);
router.post('/restablecer-password', authController.restablecerPassword);
router.post('/logout', verificarToken, authController.cerrarSesion);

module.exports = router;
