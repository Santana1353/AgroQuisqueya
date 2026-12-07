# Módulo comercial — Integrante 2

Este módulo cubre la parte asignada al Integrante 2: carrito, pedidos, entrega, pagos, comisiones y reportes de ventas.

## Funcionalidades incluidas

- Carrito con productos de varios productores, agrupados por vendedor.
- Selección de delivery o recogida según las opciones de cada productor.
- Cálculo del subtotal, costo de entrega, total y descuentos por precio al por mayor.
- Validación de productos activos e inventario antes de crear el pedido.
- Creación de un pedido independiente por productor al confirmar una compra múltiple.
- Historial de pedidos del comprador y seguimiento del estado.
- Panel del productor para confirmar, rechazar y avanzar el estado de sus pedidos.
- Comisión del 5% calculada sobre el subtotal de productos; el costo de entrega no forma parte de la base de comisión.
- Registro de pedidos entregados pendientes de liquidación y cálculo del monto neto para el productor.
- Reporte de ventas del productor con filtros por período y exportación CSV.
- Persistencia local del carrito, productos y pedidos para conservar la demostración al recargar el navegador.
- Esquema SQL inicial para pedidos, detalle, pagos y liquidaciones en `database/commerce-schema.sql`.

## Rutas principales

| Ruta | Función |
|---|---|
| `/carrito` | Revisar productos, cantidades y método de entrega |
| `/checkout` | Confirmar la compra mediante el flujo de demostración |
| `/pedidos` | Consultar pedidos e historial del comprador |
| `/productor/pedidos` | Gestionar pedidos recibidos |
| `/productor/reportes` | Consultar ventas, comisión y liquidaciones |
| `/admin/liquidaciones` | Revisar montos pendientes y marcar liquidaciones |

## Reglas de negocio

- Comisión de plataforma: 5% del subtotal de los productos.
- El costo de entrega se suma al total del comprador, pero no se utiliza para calcular la comisión.
- Cada productor recibe un pedido separado cuando el carrito contiene artículos de varios productores.
- La liquidación se habilita cuando el pedido figura como entregado y todavía no ha sido liquidado.
- La plataforma no distribuye automáticamente el dinero al productor; solo registra el monto pendiente y permite marcarlo como liquidado en la demostración.

## Limitaciones actuales

- El pago es simulado. No existe integración con una pasarela bancaria y no deben introducirse datos reales de tarjetas.
- Los datos se conservan en `localStorage` del navegador, no se sincronizan entre dispositivos ni usuarios.
- Las notificaciones por correo se muestran como mensajes de interfaz; falta configurar un servicio real.
- La autenticación y la identificación del productor activo deben conectarse al módulo del Integrante 1. Actualmente se usan IDs de demostración (`u1` y `p1`).
- El esquema SQL es una base de integración; debe enlazarse con las tablas reales de usuarios y productores y exponerse mediante endpoints del backend.

## Prueba manual sugerida

1. Abrir `/` y agregar al carrito productos de dos productores.
2. Entrar a `/carrito` y cambiar entre delivery y recogida cuando esté disponible.
3. Confirmar la compra desde `/checkout` usando el pago de demostración.
4. Verificar que se generen pedidos separados en `/pedidos`.
5. Cambiar al perfil de productor de demostración y revisar `/productor/pedidos`.
6. Avanzar un pedido hasta `entregado` y revisar el reporte y la liquidación.
7. Recargar el navegador y comprobar que los cambios locales permanecen.
