CREATE DATABASE IF NOT EXISTS tienda_ropa;
USE tienda_ropa;

CREATE TABLE IF NOT EXISTS categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(255),
    estado TINYINT DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(255),
    precio DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    talla VARCHAR(20),
    color VARCHAR(50),
    id_categoria INT NOT NULL,
    estado TINYINT DEFAULT 1,
    FOREIGN KEY (id_categoria) REFERENCES categorias(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    id_rol INT NOT NULL,
    estado TINYINT NOT NULL DEFAULT 1,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    intentos_fallidos INT NOT NULL DEFAULT 0,
    bloqueado_hasta DATETIME NULL,
    FOREIGN KEY (id_rol) REFERENCES roles(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ventas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(10,2) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'COMPLETADA',
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS detalle_ventas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_venta INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_venta) REFERENCES ventas(id),
    FOREIGN KEY (id_producto) REFERENCES productos(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS registros_acceso (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    evento VARCHAR(100) NOT NULL,
    ip VARCHAR(45),
    navegador VARCHAR(255),
    fecha_hora TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recuperacion_password (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    token CHAR(64) NOT NULL,
    fecha_expiracion DATETIME NOT NULL,
    utilizado TINYINT NOT NULL DEFAULT 0,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id),
    INDEX idx_recuperacion_usuario_token (id_usuario, token)
) ENGINE=InnoDB;

INSERT INTO roles (nombre)
SELECT 'Administrador'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE nombre = 'Administrador');

INSERT INTO roles (nombre)
SELECT 'Vendedor'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE nombre = 'Vendedor');

-- Datos iniciales de categorías (solo si la tabla está vacía)
INSERT INTO categorias (nombre, descripcion)
SELECT 'Pantalones', 'Categoría de pantalones'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nombre='Pantalones');

INSERT INTO categorias (nombre, descripcion)
SELECT 'Camisas', 'Categoría de camisas'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nombre='Camisas');

-- Los productos de ejemplo se agregan desde la interfaz.
-- Si ya tienes los tres productos de la práctica, NO vuelvas a insertarlos.