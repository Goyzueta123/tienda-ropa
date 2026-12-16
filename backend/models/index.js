const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Categoria = sequelize.define('Categoria', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    descripcion: { type: DataTypes.STRING(255), allowNull: true },
    estado: { type: DataTypes.TINYINT, allowNull: false, defaultValue: 1 }
}, { tableName: 'categorias' });

const Producto = sequelize.define('Producto', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    descripcion: { type: DataTypes.STRING(255), allowNull: true },
    precio: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    talla: { type: DataTypes.STRING(20), allowNull: true },
    color: { type: DataTypes.STRING(50), allowNull: true },
    id_categoria: { type: DataTypes.INTEGER, allowNull: false },
    estado: { type: DataTypes.TINYINT, allowNull: false, defaultValue: 1 }
}, { tableName: 'productos' });

const Rol = sequelize.define('Rol', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING(50), allowNull: false }
}, { tableName: 'roles' });

const Usuario = sequelize.define('Usuario', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    apellido: { type: DataTypes.STRING(100), allowNull: false },
    correo: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: false },
    id_rol: { type: DataTypes.INTEGER, allowNull: false },
    estado: { type: DataTypes.TINYINT, allowNull: false, defaultValue: 1 },
    fecha_creacion: { type: DataTypes.DATE, allowNull: true },
    intentos_fallidos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    bloqueado_hasta: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'usuarios' });

const Venta = sequelize.define('Venta', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER, allowNull: false },
    fecha: { type: DataTypes.DATE, allowNull: true },
    total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    estado: { type: DataTypes.STRING(20), allowNull: false }
}, { tableName: 'ventas' });

const DetalleVenta = sequelize.define('DetalleVenta', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_venta: { type: DataTypes.INTEGER, allowNull: false },
    id_producto: { type: DataTypes.INTEGER, allowNull: false },
    cantidad: { type: DataTypes.INTEGER, allowNull: false },
    precio_unitario: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
}, { tableName: 'detalle_ventas' });

const RegistroAcceso = sequelize.define('RegistroAcceso', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER, allowNull: false },
    evento: { type: DataTypes.STRING(100), allowNull: false },
    ip: { type: DataTypes.STRING(45), allowNull: true },
    navegador: { type: DataTypes.STRING(255), allowNull: true },
    fecha_hora: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'registros_acceso' });

const RecuperacionPassword = sequelize.define('RecuperacionPassword', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER, allowNull: false },
    token: { type: DataTypes.STRING(64), allowNull: false },
    fecha_expiracion: { type: DataTypes.DATE, allowNull: false },
    utilizado: { type: DataTypes.TINYINT, allowNull: false, defaultValue: 0 }
}, { tableName: 'recuperacion_password' });

Categoria.hasMany(Producto, { foreignKey: 'id_categoria' });
Producto.belongsTo(Categoria, { foreignKey: 'id_categoria', as: 'categoria' });
Rol.hasMany(Usuario, { foreignKey: 'id_rol' });
Usuario.belongsTo(Rol, { foreignKey: 'id_rol', as: 'rolRelacion' });
Usuario.hasMany(Venta, { foreignKey: 'id_usuario' });
Venta.belongsTo(Usuario, { foreignKey: 'id_usuario', as: 'usuario' });
Venta.hasMany(DetalleVenta, { foreignKey: 'id_venta', as: 'detalles' });
DetalleVenta.belongsTo(Venta, { foreignKey: 'id_venta' });
DetalleVenta.belongsTo(Producto, { foreignKey: 'id_producto', as: 'producto' });
Usuario.hasMany(RegistroAcceso, { foreignKey: 'id_usuario' });
RegistroAcceso.belongsTo(Usuario, { foreignKey: 'id_usuario', as: 'usuario' });
Usuario.hasMany(RecuperacionPassword, { foreignKey: 'id_usuario' });
RecuperacionPassword.belongsTo(Usuario, { foreignKey: 'id_usuario' });

module.exports = {
    sequelize,
    Categoria,
    Producto,
    Rol,
    Usuario,
    Venta,
    DetalleVenta,
    RegistroAcceso,
    RecuperacionPassword
};
