# AgroQuisqueya
Marketplace agrícola web responsive. Frontend Next.js, React, TypeScript y Tailwind CSS. Backend inicial Express/Node.js y SQL Server mediante mssql. Axios preparado; JWT, bcryptjs y Cloudinary son dependencias previstas, todavía sin implementar.

## Ejecutar el diseño original ampliado
En PowerShell, desde la raíz: `npm install` y `npm run dev`. Abrir http://localhost:3000. El catálogo utiliza datos locales de demostración (15 productos activos y uno inactivo). Las siete imágenes nuevas son ilustraciones originales locales, no fotografías. Precios y productores son ejemplos.

## API inicial opcional
1. Ejecutar database/schema.sql y database/seed.sql en SQL Server Management Studio.
2. `cd backend`; `npm install`; `Copy-Item .env.example .env`.
3. Completar credenciales de SQL Server y habilitar TCP/IP si corresponde. `npm run dev`.
4. Probar http://localhost:4000/api/health y http://localhost:4000/api/productos.

El frontend conserva su estado de demostración; lib/api.ts está preparado para una futura integración. No se han implementado autenticación real, persistencia de pedidos, pagos, comisiones ni subida a Cloudinary. No usar con datos reales. Las dependencias originales se conservan; si npm informa versiones no disponibles, revisar package.json y el lockfile original. El lockfile pnpm original no incluye Axios: regenerarlo si se usa pnpm.
