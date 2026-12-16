
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { sequelize } = require('./models');

// SWAGGER
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

// CORREO ELECTRONICO
const transporter = require('./config/mailer');

// RUTAS
const productosModulo = require('./routes/productos.routes');
const categoriasRoutes = require('./routes/categorias.routes');
const ventasRoutes = require('./routes/ventas.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const registrosRoutes = require('./routes/registros.routes');
const authRoutes = require('./routes/auth.routes');

// MIDDLEWARE
const verificarToken = require('./middlewares/auth.middleware');

const app = express();

// CONFIGURACIONES
app.use(cors());
app.use(express.json());

// RUTA PRINCIPAL
app.get('/', (req, res) => {
    res.json({
        mensaje: 'API de Tienda de Ropa funcionando correctamente'
    });
});

// DOCUMENTACION SWAGGER
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
);

// RUTAS DE AUTENTICACION
app.use('/auth', authRoutes);

// RUTAS PROTEGIDAS
app.use('/productos', verificarToken, productosModulo);
app.use('/categorias', verificarToken, categoriasRoutes);
app.use('/ventas', verificarToken, ventasRoutes);
app.use('/usuarios', verificarToken, usuariosRoutes);
app.use('/registros', verificarToken, registrosRoutes);

// RUTA PARA DIRECCIONES NO ENCONTRADAS
app.use((req, res) => {
    res.status(404).json({
        mensaje: 'Ruta no encontrada'
    });
});

if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter.verify(error => {
        if (error) {
            console.error('No se pudo verificar el servicio de correo:', error.message);
        } else {
            console.log('Servicio de correo conectado');
        }
    });
}

// INICIAR SERVIDOR
const PORT = process.env.PORT || 3000;
const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32 || jwtSecret === 'replace-with-a-long-random-secret') {
    console.error('Configura en backend/.env un JWT_SECRET privado de al menos 32 caracteres.');
    process.exitCode = 1;
} else {
    sequelize.authenticate().then(() => {
        console.log('Conexión a la base de datos establecida con Sequelize');
        app.listen(PORT, () => {
            console.log(`Servidor funcionando en http://localhost:${PORT}`);
            console.log(`Documentacion Swagger: http://localhost:${PORT}/api-docs`);
        });
    }).catch(error => {
        console.error('No se pudo conectar a la base de datos:', error.message);
        process.exitCode = 1;
    });
}
