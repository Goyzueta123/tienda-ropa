const bcrypt = require('bcryptjs');
const { sequelize } = require('../models');
const UsuarioModel = require('../models/usuario.model');
const evaluarPassword = require('./evaluarPassword');

async function crearAdmin() {
    const nombre = process.env.ADMIN_NAME || 'Administrador';
    const apellido = process.env.ADMIN_LASTNAME || 'Principal';
    const correo = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    const id_rol = 1;

    try {
        if (!correo || !password) {
            throw new Error('Configura ADMIN_EMAIL y ADMIN_PASSWORD en backend/.env');
        }
        if (password.length < 8 || evaluarPassword(password) === 'Débil') {
            throw new Error('ADMIN_PASSWORD debe tener al menos 8 caracteres y no ser débil');
        }

        const passwordEncriptada = await bcrypt.hash(password, 10);
        const [usuario, creado] = await UsuarioModel.crearAdministrador({
            correo,
            nombre,
            apellido,
            password: passwordEncriptada,
            id_rol
        });
        if (!creado) {
            console.log('El administrador ya existe.');
            return;
        }
        console.log('Administrador creado correctamente');
        console.log('Correo:', usuario.correo);
    } catch (error) {
        console.error('No se pudo crear el administrador:', error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

crearAdmin();