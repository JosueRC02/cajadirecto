// Tipos de la aplicación
export interface Enterprise {
  id: string;
  nombre: string;
  cedula_juridica: string;
  email: string;
  telefono?: string;
  direccion?: string;
  moneda: string;
  iva_porcentaje: number;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface User {
  id: string;
  enterprise_id: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'gerente' | 'vendedor';
  activo: boolean;
  ultimo_login?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface JWTPayload {
  userId: string;
  enterpriseId: string;
  rol: string;
  email: string;
}

export interface Producto {
  id: string;
  enterprise_id: string;
  categoria_id?: string;
  codigo_barra: string;
  nombre: string;
  descripcion?: string;
  precio_costo: number;
  precio_venta: number;
  aplica_iva: boolean;
  stock: number;
  stock_minimo: number;
  unidad_medida: string;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Cliente {
  id: string;
  enterprise_id: string;
  nombre: string;
  cedula_fisica?: string;
  cedula_juridica?: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  provincia?: string;
  canton?: string;
  distrito?: string;
  saldo_favor: number;
  saldo_deuda: number;
  activo: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Factura {
  id: string;
  enterprise_id: string;
  usuario_id: string;
  cliente_id?: string;
  numero_factura: string;
  tipo_comprobante: 'RECIBO' | 'FACTURA' | 'FACTURA_ELECTRONICA';
  subtotal: number;
  impuesto_total: number;
  descuento_total: number;
  total: number;
  moneda: string;
  tipo_pago: string;
  estado: 'COMPLETADA' | 'ANULADA' | 'DEVOLUCION';
  numero_factura_electronica?: string;
  clave_factura_electronica?: string;
  estado_electronica?: string;
  created_at: Date;
  updated_at: Date;
}

export interface LineaFactura {
  id: string;
  factura_id: string;
  producto_id: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  impuesto: number;
  total: number;
  descuento_unitario: number;
}

export interface MovimientoInventario {
  id: string;
  enterprise_id: string;
  producto_id: string;
  usuario_id: string;
  tipo_movimiento: 'VENTA' | 'ENTRADA' | 'AJUSTE' | 'DEVOLUCION' | 'PERDIDA';
  cantidad: number;
  referencia?: string;
  observacion?: string;
  created_at: Date;
}

// Solicitudes HTTP
export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateProductoRequest {
  codigo_barra: string;
  nombre: string;
  descripcion?: string;
  categoria_id?: string;
  precio_costo: number;
  precio_venta: number;
  aplica_iva?: boolean;
  stock_minimo?: number;
  unidad_medida?: string;
}

export interface CreateClienteRequest {
  nombre: string;
  cedula_fisica?: string;
  cedula_juridica?: string;
  email?: string;
  telefono?: string;
  direccion?: string;
}

export interface CrearFacturaRequest {
  cliente_id?: string;
  tipo_pago: string;
  lineas: {
    producto_id: string;
    cantidad: number;
    descuento_unitario?: number;
  }[];
  solicitar_factura_electronica?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
