/*
  Esquema inicial de comercio para AgroQuisqueya (SQL Server).
  Ejecutar después de schema.sql. Las relaciones con Usuarios y Productores
  se dejan preparadas para enlazarlas cuando se integre el módulo de autenticación.
*/
USE AgroQuisqueya;
GO

IF OBJECT_ID('dbo.Pedidos', 'U') IS NULL
CREATE TABLE dbo.Pedidos (
  id NVARCHAR(30) NOT NULL PRIMARY KEY,
  compradorId NVARCHAR(50) NOT NULL,
  productorId NVARCHAR(50) NOT NULL,
  fecha DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  estado NVARCHAR(30) NOT NULL DEFAULT 'pendiente',
  modalidadEntrega NVARCHAR(20) NOT NULL,
  direccionEntrega NVARCHAR(500) NULL,
  costoEntrega DECIMAL(12,2) NOT NULL DEFAULT 0,
  subtotal DECIMAL(12,2) NOT NULL,
  comision DECIMAL(12,2) NOT NULL,
  total DECIMAL(12,2) NOT NULL,
  pagado BIT NOT NULL DEFAULT 0,
  liquidado BIT NOT NULL DEFAULT 0,
  CONSTRAINT CK_Pedidos_Estado CHECK (estado IN ('pendiente','confirmado','preparando','en_camino','listo_recoger','entregado','cancelado')),
  CONSTRAINT CK_Pedidos_Modalidad CHECK (modalidadEntrega IN ('delivery','pickup')),
  CONSTRAINT CK_Pedidos_Montos CHECK (subtotal >= 0 AND comision >= 0 AND costoEntrega >= 0 AND total >= 0)
);
GO

IF OBJECT_ID('dbo.DetallePedido', 'U') IS NULL
CREATE TABLE dbo.DetallePedido (
  id BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  pedidoId NVARCHAR(30) NOT NULL,
  productoId NVARCHAR(100) NOT NULL,
  nombreProducto NVARCHAR(150) NOT NULL,
  unidad NVARCHAR(30) NOT NULL,
  cantidad DECIMAL(12,3) NOT NULL,
  precioUnitario DECIMAL(12,2) NOT NULL,
  totalLinea AS (cantidad * precioUnitario) PERSISTED,
  CONSTRAINT FK_DetallePedido_Pedidos FOREIGN KEY (pedidoId) REFERENCES dbo.Pedidos(id),
  CONSTRAINT CK_DetallePedido_Cantidad CHECK (cantidad > 0),
  CONSTRAINT CK_DetallePedido_Precio CHECK (precioUnitario >= 0)
);
GO

IF OBJECT_ID('dbo.Pagos', 'U') IS NULL
CREATE TABLE dbo.Pagos (
  id BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  pedidoId NVARCHAR(30) NOT NULL,
  referenciaPasarela NVARCHAR(150) NULL,
  metodo NVARCHAR(40) NOT NULL,
  estado NVARCHAR(20) NOT NULL DEFAULT 'pendiente',
  monto DECIMAL(12,2) NOT NULL,
  fecha DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT FK_Pagos_Pedidos FOREIGN KEY (pedidoId) REFERENCES dbo.Pedidos(id),
  CONSTRAINT CK_Pagos_Estado CHECK (estado IN ('pendiente','aprobado','rechazado','reembolsado')),
  CONSTRAINT CK_Pagos_Monto CHECK (monto >= 0)
);
GO

IF OBJECT_ID('dbo.Liquidaciones', 'U') IS NULL
CREATE TABLE dbo.Liquidaciones (
  id BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  productorId NVARCHAR(50) NOT NULL,
  fecha DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  totalVentas DECIMAL(12,2) NOT NULL,
  totalComision DECIMAL(12,2) NOT NULL,
  montoProductor DECIMAL(12,2) NOT NULL,
  estado NVARCHAR(20) NOT NULL DEFAULT 'pendiente',
  referencia NVARCHAR(150) NULL,
  CONSTRAINT CK_Liquidaciones_Montos CHECK (totalVentas >= 0 AND totalComision >= 0 AND montoProductor >= 0),
  CONSTRAINT CK_Liquidaciones_Estado CHECK (estado IN ('pendiente','procesada','anulada'))
);
GO

IF OBJECT_ID('dbo.LiquidacionPedidos', 'U') IS NULL
CREATE TABLE dbo.LiquidacionPedidos (
  liquidacionId BIGINT NOT NULL,
  pedidoId NVARCHAR(30) NOT NULL,
  CONSTRAINT PK_LiquidacionPedidos PRIMARY KEY (liquidacionId, pedidoId),
  CONSTRAINT FK_LiquidacionPedidos_Liquidaciones FOREIGN KEY (liquidacionId) REFERENCES dbo.Liquidaciones(id),
  CONSTRAINT FK_LiquidacionPedidos_Pedidos FOREIGN KEY (pedidoId) REFERENCES dbo.Pedidos(id)
);
GO

CREATE INDEX IX_Pedidos_Comprador_Fecha ON dbo.Pedidos(compradorId, fecha DESC);
CREATE INDEX IX_Pedidos_Productor_Estado ON dbo.Pedidos(productorId, estado);
GO
