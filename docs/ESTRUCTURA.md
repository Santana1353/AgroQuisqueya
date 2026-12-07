# Estructura del proyecto AgroQuisqueya

La organización existente ya separa las responsabilidades principales. Se conserva para no romper rutas ni imports.

- `app/`: rutas y layouts de Next.js (tienda/comprador, productor, administrador, login y registro).
- `components/store/`: interfaz de catálogo, carrito, checkout, pedidos y perfil del comprador.
- `components/producer/`: panel del productor, productos, pedidos y ajustes.
- `components/admin/`: panel administrativo.
- `components/auth/`: formularios de acceso y registro.
- `components/shared/`: componentes compartidos entre módulos.
- `components/ui/`: componentes visuales reutilizables.
- `lib/`: tipos, datos de demostración, estado global, utilidades y cliente HTTP.
- `backend/`: API inicial Express.
- `database/`: scripts SQL Server para esquema y datos iniciales.
- `public/`: iconos e imágenes locales.
- `docs/`: documentación del proyecto.

## Convenciones

- Mantener los nombres de rutas y alias `@/` existentes.
- Colocar componentes específicos de un módulo en su carpeta (`store`, `producer`, `admin`).
- Colocar componentes reutilizables en `components/shared/` o `components/ui/`.
- Mantener tipos y modelos compartidos en `lib/data.ts` hasta que se acuerde una separación mayor.
- No borrar componentes aparentemente no utilizados sin comprobar primero rutas, imports dinámicos y usos indirectos.
