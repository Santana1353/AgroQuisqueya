# AgroQuisqueya

**Marketplace de Productores Agrícolas de la República Dominicana**

AgroQuisqueya es una plataforma digital que conecta directamente a productores agrícolas con consumidores individuales y comerciales. Permite consultar productos agrícolas, comparar precios y realizar compras al detalle o al por mayor.

Los productores pueden publicar sus productos, administrar su inventario y gestionar los pedidos recibidos, ofreciendo opciones de entrega a domicilio o recogida.

## Objetivo del proyecto

Facilitar la comercialización de productos agrícolas mediante una plataforma que acerque a productores y compradores, haciendo más accesible y organizado el proceso de compra y venta.

La plataforma contempla una comisión del 5% por cada venta, calculada sobre el subtotal de los productos, sin incluir el costo de entrega.

## Funcionalidades principales

### Compradores
- Consultar el catálogo de productos agrícolas.
- Buscar y filtrar productos.
- Consultar precios al detalle y por volumen.
- Agregar productos de diferentes productores al carrito.
- Seleccionar delivery o recogida.
- Confirmar compras.
- Consultar pedidos e historial de compras.

### Productores
- Publicar y administrar productos.
- Actualizar precios e inventario.
- Establecer precios por unidad y por volumen.
- Consultar pedidos recibidos.
- Actualizar el estado de los pedidos.
- Consultar ventas, comisiones y ganancias.

### Administración
- Consultar información comercial.
- Registrar liquidaciones pendientes a productores.
- Supervisar las operaciones contempladas en el módulo administrativo.

## 🛠️ Tecnologías utilizadas

- **Next.js:** framework para el desarrollo de la aplicación.
- **React:** construcción de interfaces.
- **TypeScript:** tipado y organización del código.
- **Tailwind CSS:** diseño y estilos responsivos.
- **localStorage:** almacenamiento local de la información en el navegador.
- **Git y GitHub:** control de versiones y trabajo colaborativo.

## Requisitos previos

- Node.js LTS.
- npm.

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
```

Entrar en la carpeta del proyecto:

```bash
cd AgroQuisqueya
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Ejecutar la aplicación

```bash
npm run dev
```

Abrir en el navegador:

```text
http://localhost:3000
```

## Módulos de la aplicación

| Ruta | Funcionalidad |
|---|---|
| `/carrito` | Carrito de compras agrupado por productor y selección de entrega. |
| `/checkout` | Confirmación de compra de demostración. |
| `/pedidos` | Consulta de pedidos e historial del comprador. |
| `/productor/pedidos` | Gestión de pedidos recibidos y actualización de estados. |
| `/productor/reportes` | Consulta de ventas, comisiones, ganancias y exportación CSV. |
| `/admin/liquidaciones` | Registro de montos pendientes de liquidación a productores. |

Para conocer las funcionalidades, reglas comerciales y pruebas manuales, consultar `docs/MODULO_COMERCIAL.md`.

## Almacenamiento de información

La aplicación utiliza `localStorage` para conservar información como usuarios, productos, carrito y pedidos en el navegador.

No utiliza una base de datos externa. Por esta razón, la información no se sincroniza entre diferentes dispositivos ni entre distintos usuarios.

## Limitaciones de esta versión

AgroQuisqueya corresponde a un prototipo académico funcional. Entre sus principales limitaciones se encuentran:

- Los pagos son simulados; no existe una pasarela bancaria conectada. No introducir datos reales de tarjetas.
- La información se almacena localmente mediante `localStorage`.
- No existe sincronización de información entre dispositivos o usuarios.
- La autenticación utiliza perfiles e identificadores de demostración.
- Los avisos de correo son demostrativos; no existe un servicio externo de notificaciones conectado.

## Usuarios del sistema

- **Comprador:** consulta productos, realiza compras y gestiona pedidos.
- **Productor:** publica productos, administra inventario y gestiona ventas.
- **Administrador:** supervisa usuarios, publicaciones, pedidos y operaciones de la plataforma.

## Trabajo en equipo

El proyecto fue desarrollado de manera colaborativa, distribuyendo las responsabilidades entre los módulos de compradores, productores y gestión comercial.

Se utilizó Git y GitHub para el control de versiones, la colaboración y la integración de los cambios mediante ramas y Pull Requests.

---

**AgroQuisqueya — Del campo a tus manos.** 
