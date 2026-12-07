# Estado técnico actual

Esta documentación describe lo que se encontró en el código recibido; no implica que las funciones estén terminadas para producción.

## Frontend

- Next.js App Router, React y TypeScript.
- El estado principal está en `lib/store.tsx` mediante React Context y `useState`.
- Productos y pedidos iniciales se cargan desde arreglos locales en `lib/data.ts`.
- Carrito, productos editados y pedidos se mantienen en memoria del navegador durante la sesión; no se observa persistencia real en una base de datos desde el frontend.
- `lib/api.ts` prepara Axios para consultar `/api/productos`, pero el frontend mantiene sus datos locales y no se observa integración activa con esa API.
- La autenticación que aparece en el estado global es demostrativa (`isLoggedIn` inicia en `true` y el rol puede cambiarse localmente). No equivale a autenticación segura.

## Backend y base de datos

- `backend/src/server.js` contiene una API Express inicial, endpoint de salud y endpoint de productos conectado a SQL Server.
- `database/schema.sql` y `database/seed.sql` crean y cargan la tabla `Productos`.
- No se encontraron tablas SQL para usuarios, pedidos, pagos, comisiones o liquidaciones.
- El backend necesita un `backend/.env` local con credenciales válidas para conectarse a SQL Server. No incluir ese archivo en Git.
- `backend/.env.example` es una plantilla y no debe contener secretos reales.

## Funciones que todavía requieren implementación o integración

- Persistencia real de carrito y pedidos.
- Autenticación y autorización reales.
- Pagos reales (el estado actual marca pedidos de demostración como pagados).
- Cálculo y registro persistente de comisiones/liquidaciones.
- Integración completa del frontend con la API.
- Mapa interactivo de productores y ubicaciones.

## Precauciones

- Los datos y precios actuales son demostrativos.
- `next.config.mjs` tiene `typescript.ignoreBuildErrors: true`; esto puede ocultar errores de TypeScript durante el build. Conviene revisarlo antes de una entrega final.
- Ejecutar las pruebas en una copia o rama separada y revisar los cambios antes de fusionarlos a `main`.
