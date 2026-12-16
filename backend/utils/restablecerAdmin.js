const bcrypt = require('bcryptjs');
const { sequelize } = require('../models');
const UsuarioModel = require('../models/usuario.model');
const evaluarPassword = require('./evaluarPassword');

async function restablecerAdmin() {
    const correo = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    try {
        if (!correo || !password) {
            throw new Error('Configura ADMIN_EMAIL y ADMIN_PASSWORD en backend/.env');
        }
        if (password.length < 8 || evaluarPassword(password) === 'Débil') {
            throw new Error('ADMIN_PASSWORD debe tener al menos 8 caracteres y no ser débil');
        }

        const passwordEncriptada = await bcrypt.hash(password, 10);

        const [actualizados] = await UsuarioModel.restablecerAdministrador(correo, passwordEncriptada);
        if (actualizados === 0) {
            console.log('No se encontró el administrador.');
            return;
        }
        console.log('Contraseña restablecida correctamente.');
        console.log('Intentos fallidos reiniciados.');
        console.log('Bloqueo temporal eliminado.');
    } catch (error) {
        console.error('No se pudo restablecer el administrador:', error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

restablecerAdmin();
