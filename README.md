# AgroQuisqueya

Marketplace agrícola responsive para conectar productores de la República Dominicana con compradores individuales y comerciales.

## Tecnologías

- Next.js App Router, React y TypeScript
- Tailwind CSS
- API inicial con Express
- SQL Server

## Requisitos

- Node.js LTS instalado
- npm
- SQL Server solo si se desea preparar la base de datos y probar el backend

## Ejecutar el frontend

Desde la carpeta raíz:

```bash
npm install
npm run dev
```

Abrir http://localhost:3000.

## Ejecutar el backend (base inicial)

En otra terminal:

```bash
cd backend
npm install
```

Crear `backend/.env` a partir de `backend/.env.example`, completar las credenciales de SQL Server y ejecutar:

```bash
npm run dev
```

Comprobar http://localhost:4000/api/health y http://localhost:4000/api/productos.

## Base de datos

En SQL Server Management Studio, ejecutar en este orden:

1. `database/schema.sql`
2. `database/seed.sql`
3. `database/commerce-schema.sql`

El tercer archivo agrega las tablas iniciales para pedidos, detalle de pedidos, pagos y liquidaciones. Deben integrarse con las tablas reales de usuarios y productores cuando se conecte el módulo de autenticación.

## Módulo comercial del Integrante 2

El proyecto incluye el trabajo de carrito, checkout, pedidos, entrega, comisión, liquidaciones y reportes:

- `/carrito`: carrito agrupado por productor y selección de delivery o recogida.
- `/checkout`: confirmación de compra de demostración.
- `/pedidos`: pedidos e historial del comprador.
- `/productor/pedidos`: gestión de pedidos recibidos y avance de estados.
- `/productor/reportes`: ventas, comisión, neto y exportación CSV.
- `/admin/liquidaciones`: registro de montos pendientes de liquidar a productores.

La comisión configurada es del 5% sobre el subtotal de los productos. El costo de entrega se suma al total del comprador, pero no forma parte de la base para calcular la comisión.

Consulta `docs/MODULO_COMERCIAL.md` para ver las funcionalidades, reglas y pruebas manuales.

## Limitaciones que deben conocerse

- El pago es simulado: no existe una pasarela bancaria conectada. No introducir datos reales de tarjetas.
- El carrito, los productos y los pedidos se conservan en el navegador mediante `localStorage`; no se sincronizan entre dispositivos ni usuarios.
- La API actual solo tiene endpoints iniciales de salud y consulta de productos. Las tablas comerciales están preparadas como base, pero todavía falta conectarlas a endpoints y al frontend.
- La aplicación usa perfiles e IDs de demostración (`u1` y `p1`). La autenticación real y la selección del productor activo deben integrarse con el módulo del Integrante 1.
- Los avisos de correo son textos de demostración; no se ha conectado un servicio de notificaciones.

## Trabajo en equipo

- No trabajar directamente sobre `main`.
- Crear una rama por módulo y actualizarla antes de empezar.
- Subir cambios mediante commits claros y Pull Requests.
- No subir archivos `.env`, credenciales, `node_modules`, `.next` ni la carpeta `.git`.
