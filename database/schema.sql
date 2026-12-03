IF DB_ID('AgroQuisqueya') IS NULL CREATE DATABASE AgroQuisqueya;
GO
USE AgroQuisqueya;
GO
IF OBJECT_ID('dbo.Productos','U') IS NULL
CREATE TABLE dbo.Productos (
 id NVARCHAR(100) PRIMARY KEY, name NVARCHAR(150) NOT NULL, categoryId NVARCHAR(50) NOT NULL,
 producerId NVARCHAR(50) NOT NULL, image NVARCHAR(500) NOT NULL, unit NVARCHAR(30) NOT NULL,
 price DECIMAL(12,2) NOT NULL CHECK(price>0), minQty DECIMAL(12,3) NULL,
 wholesalePrice DECIMAL(12,2) NULL, stock DECIMAL(12,3) NOT NULL CHECK(stock>=0),
 description NVARCHAR(500) NOT NULL, harvest DATE NOT NULL, active BIT NOT NULL DEFAULT 1,
 CHECK ((minQty IS NULL AND wholesalePrice IS NULL) OR (minQty IS NOT NULL AND wholesalePrice IS NOT NULL AND minQty>0 AND wholesalePrice>0 AND wholesalePrice<=price))
);
