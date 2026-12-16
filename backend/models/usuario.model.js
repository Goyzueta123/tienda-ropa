const { Usuario, Rol } = require('./index');

const UsuarioModel = {
    obtenerTodos() {
        return Usuario.findAll({
            attributes: ['id', 'nombre', 'apellido', 'correo', 'id_rol', 'estado', 'fecha_creacion'],
            include: [{ model: Rol, as: 'rolRelacion', attributes: ['nombre'] }],
            order: [['id', 'DESC']]
        });
    },

    crear(datos) {
        return Usuario.create({ ...datos, estado: 1 });
    },

    async actualizar(id, datos) {
        const usuario = await Usuario.findByPk(id);
        if (!usuario) return null;
        return usuario.update(datos);
    },

    desactivar(id) {
        return Usuario.update({ estado: 0 }, { where: { id, estado: 1 } });
    },

    async reactivar(id) {
        const usuario = await Usuario.findByPk(id);
        if (!usuario) return null;
        return usuario.update({ estado: 1 });
    },

    crearAdministrador(datos) {
        return Usuario.findOrCreate({
            where: { correo: datos.correo },
            defaults: {
                nombre: datos.nombre,
                apellido: datos.apellido,
                password: datos.password,
                id_rol: datos.id_rol,
                estado: 1
            }
        });
    },

    restablecerAdministrador(correo, password) {
        return Usuario.update({
            password,
            intentos_fallidos: 0,
            bloqueado_hasta: null
        }, { where: { correo } });
    }
};

module.exports = UsuarioModel;
