TIENDA DE ROPA - PROYECTO BASE

IMPORTANTE
Este ZIP contiene una versión organizada y funcional de la etapa actual:
- Backend Node.js + Express + MySQL
- CRUD de productos (listar, registrar, editar y desactivar lógicamente)
- Consulta de categorías
- Frontend React responsive para administrar productos
- SQL de estructura de base de datos

Todavía faltan requisitos avanzados del proyecto académico, como autenticación y roles,
CAPTCHA, bloqueo de intentos, recuperación de contraseña, bitácora, reportes PDF,
gráficos estadísticos, documentación Swagger/Scalar y despliegue. Se pueden implementar
sobre esta base en siguientes etapas. No se afirma que esos requisitos estén terminados.

INSTALACIÓN

1. XAMPP:
   - Inicia MySQL.
   - Abre http://localhost/phpmyadmin.
   - Si ya tienes la base tienda_ropa y las tablas categorias/productos, NO ejecutes
     de nuevo el SQL completo sin revisar primero; conserva tus datos actuales.
   - Si empiezas desde cero, importa database/tienda_ropa.sql.

2. Backend:
   - Abre una terminal en la carpeta backend.
   - Ejecuta: npm install
   - Copia .env.example y renombra la copia a .env.
   - Revisa que DB_NAME=tienda_ropa, DB_USER=root y DB_PASSWORD= (vacío si no tienes clave).
   - Ejecuta: npm run dev
   - Debe mostrar el servidor en http://localhost:3000 y conexión MySQL exitosa.

3. Probar backend:
   - Abre http://localhost:3000/api/estado
   - Abre http://localhost:3000/productos
   - Para POST/PUT/DELETE usa EchoAPI.

4. Frontend:
   - Abre otra terminal en la carpeta frontend.
   - Ejecuta: npm install
   - Ejecuta: npm run dev
   - Abre la dirección local que Vite muestre, normalmente http://localhost:5173.

ENDPOINTS
GET    /productos       Lista productos activos
POST   /productos       Registra un producto
PUT    /productos/:id   Modifica un producto
DELETE /productos/:id   Desactivación lógica (estado=0)
GET    /categorias      Lista categorías activas
GET    /api/estado      Comprueba que la API responde

PRUEBA POST EN ECHOAPI
Método: POST
URL: http://localhost:3000/productos
Body JSON:
{
  "nombre": "Polera de prueba",
  "descripcion": "Polera de algodón",
  "precio": 100,
  "stock": 5,
  "talla": "M",
  "color": "Negro",
  "id_categoria": 2
}

NOTA SOBRE LOS DATOS ACTUALES
Si tu base ya tiene las 3 filas de camisas/pantalones, no las insertes otra vez.
El frontend las consultará automáticamente cuando backend y MySQL estén funcionando.
