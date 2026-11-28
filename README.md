# API REST de Productos - Proyecto Final Integrador

API REST construida con **Node.js**, **Express**, **JWT** y **Firebase Firestore** siguiendo una arquitectura en capas.

## Estructura del proyecto

```text
├── index.js                         # Punto de entrada y configuración del servidor Express
├── package.json
├── vercel.json                      # Configuración para despliegue en Vercel
├── .env.example                     # Plantilla de variables de entorno
└── src/
    ├── config/
    │   ├── firebase.config.js       # Conexión a Firebase Firestore
    │   └── jwt.config.js            # Generación y verificación de tokens JWT
    ├── controllers/
    │   ├── auth.controller.js       # Controlador de login
    │   └── products.controller.js   # Controladores CRUD de productos
    ├── middlewares/
    │   └── auth.middleware.js       # Middleware de autenticación Bearer JWT
    ├── models/
    │   └── products.model.js        # Acceso a la colección "products" en Firestore
    ├── routes/
    │   ├── auth.routes.js           # Rutas de /auth
    │   └── products.routes.js       # Rutas de /api/products
    └── services/
        ├── auth.service.js          # Lógica de autenticación
        └── products.service.js      # Lógica de negocio de productos
```

## Configuración inicial

1. Instalá las dependencias:
   ```bash
   npm install
   ```

2. Configurá el archivo `.env` (podés tomar `.env.example` como base) con tus credenciales de **Firebase Firestore**, `JWT_SECRET` y las credenciales de administrador (`AUTH_EMAIL`, `AUTH_PASSWORD`).

3. En **Firebase Console**:
   - Creá un proyecto y habilitá **Cloud Firestore**.
   - Creá la colección `products` y agregá un documento inicial (por ejemplo con `name`, `price`, `description`, `stock`).

## Ejecución

- Producción:
  ```bash
  npm run start
  ```
- Desarrollo (auto-recarga):
  ```bash
  npm run dev
  ```
- Pruebas automatizadas:
  ```bash
  npm test
  ```

## Endpoints

### Autenticación

- `POST /auth/login`
  - Body JSON: `{ "email": "admin@techlab.com", "password": "admin123" }`
  - Respuesta `200`: `{ "message": "Autenticación exitosa.", "token": "<jwt>" }`
  - Errores: `400` (faltan datos), `401` (credenciales inválidas).

### Productos

- `GET /api/products` — Devuelve todos los productos (`200`).
- `GET /api/products/:id` — Devuelve el producto por ID (`200`), o `404` si no existe.
- `POST /api/products/create` *(Protegido con `Authorization: Bearer <token>`)* — Crea un nuevo producto en Firestore (`201`). Requiere al menos `name` en el body.
- `DELETE /api/products/:id` *(Protegido con `Authorization: Bearer <token>`)* — Elimina el producto por ID (`200`), o `404` si no existe.

### Manejo de errores

- `400`: Petición con cuerpo vacío, faltante o JSON malformado.
- `401`: Token no proporcionado o formato `Bearer` inválido / credenciales inválidas en login.
- `403`: Token JWT inválido o expirado.
- `404`: Ruta desconocida o producto no encontrado.
- `500`: Error interno del servidor o falla de conexión con Firestore.

