// Re-exportar tipos del servidor (en un proyecto real, compartir desde un paquete @shared)
export interface User {
  id: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'gerente' | 'vendedor';
  enterprise_id: string;
}

export interface Producto {
  id: string;
  codigo_barra: string;
  nombre: string;
  precio_venta: number;
  stock: number;
  aplica_iva: boolean;
}

export interface Cliente {
  id: string;
  nombre: string;
  cedula_fisica?: string;
  cedula_juridica?: string;
}

export interface LineaCarrito {
  producto_id: string;
  nombre: string;
  cantidad: number;
  precio_unitario: number;
  descuento_unitario?: number;
  subtotal: number;
}

export interface Carrito {
  lineas: LineaCarrito[];
  subtotal: number;
  impuesto: number;
  descuento: number;
  total: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
