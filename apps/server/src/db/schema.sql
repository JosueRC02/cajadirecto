-- ========================================
-- SISTEMA POS MINISUPER COSTA RICA
-- Schema para PostgreSQL
-- ========================================

-- Crear extensiones
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ========================================
-- 1. EMPRESAS / NEGOCIOS (para escalabilidad)
-- ========================================
CREATE TABLE enterprises (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre VARCHAR(255) NOT NULL UNIQUE,
  cedula_juridica VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL,
  telefono VARCHAR(20),
  direccion TEXT,
  moneda VARCHAR(3) DEFAULT 'CRC',
  iva_porcentaje DECIMAL(5,2) DEFAULT 13.00,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_cedula (cedula_juridica),
  INDEX idx_activo (activo)
);

-- ========================================
-- 2. USUARIOS
-- ========================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enterprise_id UUID NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol VARCHAR(50) NOT NULL DEFAULT 'vendedor', -- admin, gerente, vendedor
  activo BOOLEAN DEFAULT true,
  ultimo_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(enterprise_id, email),
  INDEX idx_enterprise_activo (enterprise_id, activo),
  INDEX idx_email (email)
);

-- ========================================
-- 3. CATEGORÍAS DE PRODUCTOS
-- ========================================
CREATE TABLE categorias (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enterprise_id UUID NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(enterprise_id, nombre),
  INDEX idx_enterprise (enterprise_id),
  INDEX idx_activo (activo)
);

-- ========================================
-- 4. PRODUCTOS
-- ========================================
CREATE TABLE productos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enterprise_id UUID NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
  categoria_id UUID REFERENCES categorias(id) ON DELETE SET NULL,
  codigo_barra VARCHAR(50) NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  precio_costo DECIMAL(10,2) NOT NULL,
  precio_venta DECIMAL(10,2) NOT NULL,
  aplica_iva BOOLEAN DEFAULT true,
  stock DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock_minimo DECIMAL(10,2) DEFAULT 10,
  unidad_medida VARCHAR(20) DEFAULT 'UNIDAD', -- UNIDAD, KG, LT, etc
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(enterprise_id, codigo_barra),
  INDEX idx_enterprise (enterprise_id),
  INDEX idx_categoria (categoria_id),
  INDEX idx_codigo_barra (codigo_barra),
  INDEX idx_activo_stock (activo, stock),
  INDEX idx_nombre_trgm (nombre)
);

-- ========================================
-- 5. CLIENTES
-- ========================================
CREATE TABLE clientes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enterprise_id UUID NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  cedula_fisica VARCHAR(20),
  cedula_juridica VARCHAR(20),
  email VARCHAR(255),
  telefono VARCHAR(20),
  direccion TEXT,
  provincia VARCHAR(100),
  canton VARCHAR(100),
  distrito VARCHAR(100),
  saldo_favor DECIMAL(12,2) DEFAULT 0, -- saldo a su favor (credito)
  saldo_deuda DECIMAL(12,2) DEFAULT 0, -- deuda con la empresa
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_enterprise (enterprise_id),
  INDEX idx_cedula (cedula_fisica, cedula_juridica),
  INDEX idx_nombre_trgm (nombre),
  INDEX idx_activo (activo)
);

-- ========================================
-- 6. FACTURAS / RECIBOS
-- ========================================
CREATE TABLE facturas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enterprise_id UUID NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
  usuario_id UUID NOT NULL REFERENCES users(id),
  cliente_id UUID REFERENCES clientes(id) ON DELETE SET NULL,
  numero_factura VARCHAR(50) NOT NULL,
  tipo_comprobante VARCHAR(20) DEFAULT 'RECIBO', -- RECIBO, FACTURA, FACTURA_ELECTRONICA
  subtotal DECIMAL(12,2) NOT NULL,
  impuesto_total DECIMAL(12,2) NOT NULL DEFAULT 0,
  descuento_total DECIMAL(12,2) DEFAULT 0,
  total DECIMAL(12,2) NOT NULL,
  moneda VARCHAR(3) DEFAULT 'CRC',
  tipo_pago VARCHAR(50) NOT NULL DEFAULT 'EFECTIVO', -- EFECTIVO, TARJETA, TRANSFERENCIA, CREDITO
  estado VARCHAR(50) DEFAULT 'COMPLETADA', -- COMPLETADA, ANULADA, DEVOLUCION
  
  -- Para facturas electrónicas
  numero_factura_electronica VARCHAR(50),
  clave_factura_electronica VARCHAR(50),
  estado_electronica VARCHAR(50), -- NO_REQUERIDA, PENDIENTE, ACEPTADA, RECHAZADA
  xml_electronica LONGTEXT,
  fecha_envio_electronica TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(enterprise_id, numero_factura),
  INDEX idx_enterprise_fecha (enterprise_id, created_at),
  INDEX idx_usuario (usuario_id),
  INDEX idx_cliente (cliente_id),
  INDEX idx_estado (estado)
);

-- ========================================
-- 7. LÍNEAS DE FACTURA (Detalles)
-- ========================================
CREATE TABLE lineas_factura (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  factura_id UUID NOT NULL REFERENCES facturas(id) ON DELETE CASCADE,
  producto_id UUID NOT NULL REFERENCES productos(id),
  cantidad DECIMAL(10,2) NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  impuesto DECIMAL(12,2) DEFAULT 0,
  total DECIMAL(12,2) NOT NULL,
  descuento_unitario DECIMAL(10,2) DEFAULT 0,
  
  INDEX idx_factura (factura_id),
  INDEX idx_producto (producto_id)
);

-- ========================================
-- 8. MOVIMIENTOS DE INVENTARIO
-- ========================================
CREATE TABLE movimientos_inventario (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enterprise_id UUID NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
  producto_id UUID NOT NULL REFERENCES productos(id),
  usuario_id UUID NOT NULL REFERENCES users(id),
  tipo_movimiento VARCHAR(50) NOT NULL, -- VENTA, ENTRADA, AJUSTE, DEVOLUCION, PERDIDA
  cantidad DECIMAL(10,2) NOT NULL,
  referencia VARCHAR(255), -- numero de factura, numero de entrada, etc
  observacion TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_enterprise_fecha (enterprise_id, created_at),
  INDEX idx_producto (producto_id),
  INDEX idx_tipo (tipo_movimiento)
);

-- ========================================
-- 9. PROVEEDORES
-- ========================================
CREATE TABLE proveedores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enterprise_id UUID NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
  nombre VARCHAR(255) NOT NULL,
  cedula_juridica VARCHAR(20),
  email VARCHAR(255),
  telefono VARCHAR(20),
  direccion TEXT,
  contacto_nombre VARCHAR(255),
  contacto_telefono VARCHAR(20),
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_enterprise (enterprise_id),
  INDEX idx_nombre (nombre)
);

-- ========================================
-- 10. ENTRADAS DE MERCADERÍA
-- ========================================
CREATE TABLE entradas_mercaderia (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enterprise_id UUID NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
  proveedor_id UUID REFERENCES proveedores(id),
  usuario_id UUID NOT NULL REFERENCES users(id),
  numero_entrada VARCHAR(50) NOT NULL,
  numero_factura_proveedor VARCHAR(50),
  total DECIMAL(12,2),
  observacion TEXT,
  recibido_por UUID REFERENCES users(id),
  estado VARCHAR(50) DEFAULT 'COMPLETADA', -- PENDIENTE, RECIBIDA, COMPLETADA
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE(enterprise_id, numero_entrada),
  INDEX idx_enterprise (enterprise_id),
  INDEX idx_proveedor (proveedor_id)
);

-- ========================================
-- 11. LÍNEAS DE ENTRADA DE MERCADERÍA
-- ========================================
CREATE TABLE lineas_entrada (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entrada_id UUID NOT NULL REFERENCES entradas_mercaderia(id) ON DELETE CASCADE,
  producto_id UUID NOT NULL REFERENCES productos(id),
  cantidad DECIMAL(10,2) NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  
  INDEX idx_entrada (entrada_id),
  INDEX idx_producto (producto_id)
);

-- ========================================
-- 12. CAJA (Cierre diario)
-- ========================================
CREATE TABLE cajas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enterprise_id UUID NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
  usuario_id UUID NOT NULL REFERENCES users(id),
  fecha_apertura TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_cierre TIMESTAMP,
  saldo_inicial DECIMAL(12,2) NOT NULL DEFAULT 0,
  saldo_final DECIMAL(12,2),
  total_ventas DECIMAL(12,2) DEFAULT 0,
  total_efectivo DECIMAL(12,2) DEFAULT 0,
  total_tarjeta DECIMAL(12,2) DEFAULT 0,
  diferencia DECIMAL(12,2),
  observacion TEXT,
  estado VARCHAR(50) DEFAULT 'ABIERTA', -- ABIERTA, CERRADA
  
  INDEX idx_enterprise_fecha (enterprise_id, fecha_apertura),
  INDEX idx_estado (estado)
);

-- ========================================
-- 13. AUDITORÍA
-- ========================================
CREATE TABLE auditoria (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  enterprise_id UUID NOT NULL REFERENCES enterprises(id) ON DELETE CASCADE,
  usuario_id UUID REFERENCES users(id),
  tabla_afectada VARCHAR(255) NOT NULL,
  tipo_operacion VARCHAR(20) NOT NULL, -- INSERT, UPDATE, DELETE
  registro_id VARCHAR(255),
  datos_anterior JSONB,
  datos_nuevo JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_enterprise_tabla (enterprise_id, tabla_afectada),
  INDEX idx_fecha (created_at)
);

-- ========================================
-- ÍNDICES ADICIONALES PARA RENDIMIENTO
-- ========================================
CREATE INDEX idx_productos_search ON productos USING GIN (
  to_tsvector('spanish', nombre || ' ' || COALESCE(descripcion, ''))
);

-- ========================================
-- VISTAS ÚTILES
-- ========================================

-- Vista: Stock bajo (menor al mínimo)
CREATE VIEW productos_stock_bajo AS
SELECT 
  p.id,
  p.enterprise_id,
  p.nombre,
  p.stock,
  p.stock_minimo,
  (p.stock_minimo - p.stock) as unidades_faltantes
FROM productos p
WHERE p.activo = true AND p.stock < p.stock_minimo;

-- Vista: Resumen de ventas por día
CREATE VIEW resumen_ventas_diarias AS
SELECT 
  f.enterprise_id,
  DATE(f.created_at) as fecha,
  COUNT(f.id) as numero_facturas,
  SUM(f.subtotal) as subtotal,
  SUM(f.impuesto_total) as impuestos,
  SUM(f.descuento_total) as descuentos,
  SUM(f.total) as total
FROM facturas f
WHERE f.estado = 'COMPLETADA'
GROUP BY f.enterprise_id, DATE(f.created_at);

-- Vista: Top 10 productos más vendidos (por mes)
CREATE VIEW productos_mas_vendidos AS
SELECT 
  p.enterprise_id,
  p.id,
  p.nombre,
  SUM(lf.cantidad) as cantidad_vendida,
  SUM(lf.total) as total_vendido
FROM productos p
JOIN lineas_factura lf ON p.id = lf.producto_id
JOIN facturas f ON lf.factura_id = f.id
WHERE f.estado = 'COMPLETADA' 
  AND f.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY p.enterprise_id, p.id, p.nombre
ORDER BY cantidad_vendida DESC;
