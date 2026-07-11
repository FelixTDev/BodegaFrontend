# Camuchita Frontend

Frontend administrativo y POS de Camuchita, construido con React, TypeScript y Vite. Consume el backend FastAPI del proyecto `BodegaBackend` y opera con autenticación JWT, renovación de sesión y rutas protegidas por autenticación y rol.

## Arquitectura

Estructura principal:

```text
src/
  app/
    layout/         Shell privado y navegación
    providers/      AuthProvider y StoreProvider
    router/         Rutas públicas, privadas y guardas por rol
  features/
    auth/           Login y registro público
    cash/           Apertura y cierre de caja
    dashboard/      KPIs y métricas derivadas
    purchases/      Compras
    receivables/    Cuentas por cobrar y abonos
    sales-pos/      Punto de venta
    users/          Gestión administrativa de usuarios
    ...             Categorías, productos, clientes, proveedores, perfil
  services/
    api/            Cliente HTTP, manejo de 401 y refresh token
    auth/           Login, registro propio y perfil
    users/          Alta administrativa y gestión de usuarios
    ...             Servicios por módulo
  shared/
    components/     Tabla reutilizable
    types/          Tipos de API
    ui/             Componentes base
    utils/          Normalización, utilidades, logger
```

## Flujo de autenticación

- `POST /api/auth/login` devuelve `access_token` y `refresh_token`.
- `AuthProvider` restaura sesión con `GET /api/auth/me` si existe `access_token`.
- `access_token` y `refresh_token` se guardan solo para la sesión autenticada actual.
- Si una request recibe `401`, el cliente intenta una única renovación con `POST /api/auth/refresh`.
- Las requests concurrentes comparten una sola promesa de refresh.
- Si el refresh falla, se limpian tokens, se emite evento `unauthorized` y la app vuelve a estado no autenticado.
- Si otra pestaña elimina el token, `AuthProvider` escucha `storage` y cierra la sesión localmente.

## Registro público vs alta administrativa

Hay dos flujos distintos:

- Registro público:
  Usa `authService.register(...)`.
  Persiste tokens y autentica al usuario recién creado.
  Está pensado para creación de cuenta propia.

- Alta administrativa:
  Usa `userService.createUser(...)` contra `POST /api/users`.
  No modifica `access_token`.
  No modifica `refresh_token`.
  No reemplaza la sesión del administrador que está operando.

## Protección de rutas

- `ProtectedRoute` exige sesión válida.
- Las rutas con `allowedRoles`, por ejemplo `/usuarios`, exigen además rol compatible.
- Si auth sigue cargando, no renderiza la pantalla protegida.
- Si no hay sesión, redirige a `/login`.
- Si el rol no coincide, redirige a `/`.

## StoreProvider

`StoreProvider` solo se monta dentro del shell privado. Ya no se ejecuta en `/login`.

Responsabilidades:

- cargar cajas, sesiones, compras, ventas, cuentas por cobrar y pagos;
- exponer helpers de refresco;
- ejecutar mutaciones transaccionales y volver a sincronizar el estado;
- normalizar payloads numéricos del backend antes de exponerlos a UI.

El frontend ya no usa `localStorage` como simulación de datos de negocio. `localStorage` queda reservado para tokens JWT y limpieza de claves legacy.

## Endpoints consumidos

Autenticación:

- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/refresh`
- `GET /api/auth/me`

Usuarios:

- `POST /api/users`
- `GET /api/users`
- `GET /api/users/{usuario_id}`
- `PUT /api/users/{usuario_id}`
- `DELETE /api/users/{usuario_id}`

Caja:

- `GET /api/cash/boxes`
- `POST /api/cash/boxes`
- `GET /api/cash/sessions`
- `POST /api/cash/sessions/open`
- `POST /api/cash/sessions/{session_id}/close`

Ventas, compras y cuentas por cobrar:

- `GET /api/sales`
- `POST /api/sales`
- `GET /api/purchases`
- `POST /api/purchases`
- `GET /api/receivables`
- `GET /api/receivables/payments`
- `POST /api/receivables/payments`

Catálogo:

- `GET /api/products`
- `POST /api/products`
- `POST /api/products/{producto_id}/ajustes`
- `GET /api/categories`
- `POST /api/categories`
- `GET /api/clients`
- `POST /api/clients`
- `GET /api/suppliers`
- `POST /api/suppliers`
- `GET /api/inventory/movements`

## Roles

- `admin`
  Puede acceder a módulos administrativos y ejecutar `/api/users/*`, caja, ventas, compras, receivables e inventario protegido.

- `user`
  No puede acceder a `/usuarios` ni a endpoints administrativos protegidos por rol.

## Variables de entorno

Archivo `.env` para desarrollo local:

```dotenv
VITE_API_URL=http://127.0.0.1:8000
```

En Vercel configura la misma variable con la URL pública del backend Render:

```dotenv
VITE_API_URL=https://REEMPLAZAR-CON-TU-BACKEND.onrender.com
```

## Comandos

Instalación:

```bash
npm install
```

Desarrollo:

```bash
npm run dev
```

Build:

```bash
npm run build
```

Lint:

```bash
npm run lint
```

Tests unitarios e integración frontend:

```bash
npm test
```

## Requisitos para backend

- Backend FastAPI corriendo y accesible en `VITE_API_URL`.
- CORS habilitado para el dominio del frontend.
- Endpoints JWT funcionando con `access_token` y `refresh_token`.
- Para desarrollo local, el backend puede correr en `http://127.0.0.1:8000`.

## Producción

Recomendaciones mínimas:

- usar `VITE_API_URL` apuntando al backend productivo;
- servir frontend por HTTPS;
- configurar rewrites SPA a `index.html` si el host no soporta SPA routing por defecto;
- no usar `SECRET_KEY` insegura en backend;
- no habilitar logs de depuración sensibles en frontend ni backend;
- validar CORS exacto y no usar comodines innecesarios;
- revisar separación entre registro público y creación administrativa antes de abrir alta pública en internet.

## Despliegue en Vercel

- Framework preset: `Vite`
- Build command: `npm run build`
- Output directory: `dist`
- Variable requerida en Preview y Production: `VITE_API_URL`
- Si abres rutas directas como `/usuarios` o `/profile`, Vercel debe reescribirlas a `index.html`.

## Estado de pruebas

El repositorio incluye pruebas unitarias e integración con Vitest para:

- auth y restauración de sesión;
- refresh token concurrente;
- guardas de rutas por rol;
- alta administrativa sin reemplazo de sesión;
- dashboard metrics;
- login page;
- POS, caja y compras.

Las pruebas E2E navegador-backend no estaban configuradas en este frontend al momento de esta actualización. La verificación actual cubre frontend con Vitest e integración backend con `pytest`.
