Materia: Programación WEB III
# Tienda de Ropa

Aplicación de inventario y ventas con React, Node.js, Express, Sequelize y MySQL.

## Requisitos

- Node.js y npm
- MySQL

## Preparación

1. En MySQL Workbench, abre y ejecuta `database/tienda_ropa.sql`. Si ya tienes datos, haz una copia de seguridad antes de actualizar la base.
2. En `backend`, copia `.env.example` a `.env` y configura la conexión a MySQL. Si ya existe un `.env`, conserva sus valores y añade solo las variables que falten.
3. Reemplaza el valor de ejemplo por un `JWT_SECRET` aleatorio y privado de al menos 32 caracteres. Para habilitar recuperación de contraseña, configura `EMAIL_USER` y `EMAIL_PASS` con una contraseña de aplicación de Gmail.
4. Define `ADMIN_EMAIL` y `ADMIN_PASSWORD` para la cuenta inicial. La contraseña debe tener al menos 8 caracteres y no ser débil.
5. Si el backend no usa el puerto 3000, copia `frontend/.env.example` a `frontend/.env` y actualiza `VITE_API_URL`.

## Iniciar

En una terminal:

```text
cd backend
npm install
npm run create-admin
npm run dev
```

En otra terminal, desde la carpeta del proyecto:

```text
cd frontend
npm install
npm run dev
```

Abre la dirección local que muestra Vite. El backend usa `http://localhost:3000` por defecto y publica Swagger en `http://localhost:3000/api-docs`.

La cuenta inicial se crea con los valores de `ADMIN_EMAIL` y `ADMIN_PASSWORD` del archivo local `backend/.env`; el proyecto no incluye una contraseña administrativa predeterminada.

Para cambiar la contraseña administrativa más adelante, actualiza `ADMIN_PASSWORD` en `.env` y ejecuta `npm run reset-admin` desde `backend`.

## Estructura MVC del backend

- `backend/models`: definiciones Sequelize y repositorios con el acceso a datos de cada dominio.
- `backend/controllers`: validación y coordinación de solicitudes y respuestas.
- `backend/routes`: documentación Swagger, endpoints y middleware asociado.
