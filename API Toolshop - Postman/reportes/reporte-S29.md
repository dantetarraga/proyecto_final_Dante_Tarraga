# Reporte de pruebas de API · Toolshop

Carpeta **Reporte** de `API Toolshop - Postman/postman/Suite-API-Toolshop.postman_collection.json` (5 requests), environment Toolshop - Practice Software Testing (`apiVersion` 5.0.0). Fecha de la corrida: 9/12/2026, 11:55:28 a. m.

**Pruebas: 8 · Pasaron: 8 · Fallaron: 0 · Aprobación: 100.0 %**

| # | Request | Código | ms | Prueba | Estado |
|---:|---|---:|---:|---|---|
| 1 | 01 POST users login – Usuario común, inicia el reporte – 200 | 200 | 696 | Responde 200 | PASÓ |
| 2 | 01 POST users login – Usuario común, inicia el reporte – 200 | 200 | 696 | La respuesta trae un token | PASÓ |
| 3 | 02 GET products – Primer producto (guarda el id) – 200 | 200 | 620 | Responde 200 | PASÓ |
| 4 | 02 GET products – Primer producto (guarda el id) – 200 | 200 | 620 | Hay al menos un producto | PASÓ |
| 5 | 03 GET products id – Producto existente – 200 | 200 | 626 | Responde 200 | PASÓ |
| 6 | 03 GET products id – Producto existente – 200 | 200 | 626 | El precio es un número | PASÓ |
| 7 | 04 GET users me – Perfil con el token del login – 200 | 200 | 650 | Responde 200 | PASÓ |
| 8 | 04 GET users me – Perfil con el token del login – 200 | 200 | 650 | El usuario trae correo | PASÓ |

Texto del reporte (el mismo que muestra la pestaña Visualization del request 05):

```
PASÓ: 01 POST users login – Usuario común, inicia el reporte – 200 | Responde 200
PASÓ: 01 POST users login – Usuario común, inicia el reporte – 200 | La respuesta trae un token
PASÓ: 02 GET products – Primer producto (guarda el id) – 200 | Responde 200
PASÓ: 02 GET products – Primer producto (guarda el id) – 200 | Hay al menos un producto
PASÓ: 03 GET products id – Producto existente – 200 | Responde 200
PASÓ: 03 GET products id – Producto existente – 200 | El precio es un número
PASÓ: 04 GET users me – Perfil con el token del login – 200 | Responde 200
PASÓ: 04 GET users me – Perfil con el token del login – 200 | El usuario trae correo
```
