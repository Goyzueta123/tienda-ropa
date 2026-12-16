const { RegistroAcceso, Usuario } = require('./index');

const RegistroModel = {
    obtenerTodos() {
        return RegistroAcceso.findAll({
            attributes: ['id', 'id_usuario', 'evento', 'ip', 'navegador', 'fecha_hora'],
            include: [{ model: Usuario, as: 'usuario', attributes: ['nombre', 'apellido', 'correo'] }],
            order: [['fecha_hora', 'DESC']]
        });
    },

    crear(datos) {
        return RegistroAcceso.create(datos);
    }
};

module.exports = RegistroModel;
