# Matriz de acceso de la API de Toolshop

Roles evaluados en la carpeta **Roles** de la colección `API Toolshop - Postman/postman/Suite-API-Toolshop.postman_collection.json`:

| Rol | Cómo se obtiene | Token |
|---|---|---|
| Invitado | Sin iniciar sesión | Ninguno |
| Cliente | Usuario registrado en la misma corrida (`qa.cliente.<timestamp>@example.com`) | `customerToken` |
| Administrador | `admin@practicesoftwaretesting.com` (cuenta pública de la demo) | `adminToken` |

El cliente se registra en cada corrida porque las cuentas de ejemplo (`customer@…`) son compartidas y suelen quedar bloqueadas por intentos fallidos de otras personas.

## Matriz esperada y verificada

✅ permitido · ⛔ denegado (401 sin token, 401 o 403 con token sin permiso) · 🔒 solo sus propios datos

| Operación | Endpoint | Invitado | Cliente | Administrador |
|---|---|:---:|:---:|:---:|
| Ver catálogo | `GET /products` | ✅ 200 | ✅ 200 | ✅ 200 |
| Ver perfil | `GET /users/me` | ⛔ 401 | ✅ 200 | ✅ 200 |
| Listar usuarios | `GET /users` | ⛔ 401 | ⛔ 403 | ✅ 200 |
| Ver un usuario | `GET /users/{id}` | ⛔ 401 | 🔒 200 | ✅ 200 |
| Listar facturas | `GET /invoices` | ⛔ 401 | 🔒 200 | ✅ 200 (de todos) |
| Ver factura ajena | `GET /invoices/{id}` | ⛔ 401 | ⛔ 404 | ✅ 200 |
| Listar favoritos | `GET /favorites` | ⛔ 401 | 🔒 200 | — |
| Listar mensajes | `GET /messages` | ⛔ 401 | 🔒 200 | ✅ 200 (de todos) |
| Reporte de ventas | `GET /reports/total-sales-of-years` | ⛔ 401 | ⛔ 403 | ✅ 200 |
| Eliminar marca | `DELETE /brands/{id}` | ⛔ 401 | ⛔ 403 | ✅ 204 |

La colección prueba 10 de estas celdas (máximo 10 requests en la carpeta **Roles**):

- `Roles/Invitado`: ver catálogo (200), ver perfil (401) y listar facturas (401).
- `Roles/Cliente`: ver perfil (200), listar facturas (solo las suyas), listar usuarios (401/403) y reporte de ventas (401/403).
- `Roles/Administrador`: listar usuarios (200), listar facturas (de varios usuarios) y reporte de ventas (200).

El resto de la matriz se verificó a mano y queda como referencia.

## Desviaciones encontradas

Comportamientos de la API que no siguen la matriz o el contrato OpenAPI 5.0.0. No se fuerzan en las pruebas para que la corrida refleje la API real; quedan registrados aquí.

| Id | Hallazgo | Esperado | Observado |
|---|---|---|---|
| API-H01 | Un invitado crea marcas, categorías y productos | `POST /brands`, `/categories`, `/products` sin token → 401 | 201 Created: el contrato no declara seguridad en esos endpoints |
| API-H02 | Un cliente cambia el estado de su factura | Solo el administrador gestiona estados | `PUT /invoices/{id}/status` con token de cliente → 200 |
| API-H03 | El administrador no puede editar la factura de un cliente | 200 | `PATCH /invoices/{id}` → 404. Al 09-dic-2026 `PUT /invoices/{id}/status` ya responde 200 (lo cubre `07 Invoices`) |
| API-H04 | Respuestas de denegación inconsistentes | Siempre 403 con token sin permiso | Cliente: `DELETE /brands/{id}` → 403, pero `DELETE /products/{id}` y `DELETE /categories/{id}` → 401 |
| API-H05 | Formato de error distinto en el login | `{ "message": … }` como el resto | `POST /users/login` responde `{ "error": … }` (401 y 423) |
| API-H06 | El producto no trae la marca y la categoría completas | `BrandResponse` con `slug`, `CategoryResponse` con `parent_id` | `brand` solo trae `id` y `name`; `category` no trae `parent_id` |
| API-H07 | Facturas sin subtotal | `subtotal` numérico | Facturas de los datos de ejemplo con `subtotal: null` |
| API-H08 | Código de creación distinto al contrato | 200, como declara el contrato | `POST /products`, `/favorites`, `/invoices` y `/messages/{id}/reply` → 201 |
| API-H09 | Estado del PDF con código de error | 200 con `status` | `GET /invoices/{número}/download-pdf-status` de una factura nueva → 400 con `{ "status": "NOT_INITIATED" }` |

## Particularidades del entorno

- Toolshop reinicia su base de datos **cada hora en punto**: borra lo creado y regenera los ids. `npm run test:api` no arranca entre el minuto 56 y el minuto 5; espera al minuto 6.
- Los tokens duran 5 minutos. El script de la colección vuelve a iniciar sesión cuando faltan menos de 60 s.
