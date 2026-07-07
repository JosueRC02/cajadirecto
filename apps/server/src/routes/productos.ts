import { Router, Request, Response } from 'express';
import { getDB } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';
import { CreateProductoRequest, Producto } from '../types/index.js';
import { z } from 'zod';

const router = Router();

router.use(authenticateToken);

const createProductoSchema = z.object({
  codigo_barra: z.string().min(1),
  nombre: z.string().min(3),
  categoria_id: z.string().uuid().optional(),
  precio_costo: z.number().positive(),
  precio_venta: z.number().positive(),
  aplica_iva: z.boolean().default(true),
  stock_minimo: z.number().default(10),
  unidad_medida: z.string().default('UNIDAD'),
  descripcion: z.string().optional(),
});

router.get('/', async (req: Request, res: Response) => {
  try {
    const sql = getDB();
    const productos = await sql<Producto[]>`
      SELECT * FROM productos 
      WHERE enterprise_id = ${req.user!.enterpriseId} AND activo = true
      ORDER BY nombre ASC
    `;

    res.json({ success: true, data: productos });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ success: false, error: 'Error al obtener productos' });
  }
});

router.get('/codigo/:codigo', async (req: Request, res: Response) => {
  try {
    const sql = getDB();
    const productos = await sql<Producto[]>`
      SELECT * FROM productos 
      WHERE enterprise_id = ${req.user!.enterpriseId} 
      AND codigo_barra = ${req.params.codigo}
      AND activo = true
      LIMIT 1
    `;

    if (productos.length === 0) {
      res.status(404).json({ success: false, error: 'Producto no encontrado' });
      return;
    }

    res.json({ success: true, data: productos[0] });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Error al buscar producto' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const body = createProductoSchema.parse(req.body);
    const sql = getDB();

    const existing = await sql`
      SELECT id FROM productos 
      WHERE enterprise_id = ${req.user!.enterpriseId}
      AND codigo_barra = ${body.codigo_barra}
    `;

    if (existing.length > 0) {
      res.status(400).json({ success: false, error: 'Código de barra ya existe' });
      return;
    }

    const productos = await sql`
      INSERT INTO productos 
      (enterprise_id, codigo_barra, nombre, descripcion, categoria_id, precio_costo, precio_venta, aplica_iva, stock_minimo, unidad_medida)
      VALUES (${req.user!.enterpriseId}, ${body.codigo_barra}, ${body.nombre}, ${body.descripcion || null}, ${body.categoria_id || null}, ${body.precio_costo}, ${body.precio_venta}, ${body.aplica_iva}, ${body.stock_minimo}, ${body.unidad_medida})
      RETURNING *
    `;

    res.status(201).json({ success: true, data: productos[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'Validación fallida' });
      return;
    }
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Error al crear producto' });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const body = createProductoSchema.partial().parse(req.body);
    const sql = getDB();

    const productos = await sql`
      UPDATE productos 
      SET 
        codigo_barra = COALESCE(${body.codigo_barra || null}, codigo_barra),
        nombre = COALESCE(${body.nombre || null}, nombre),
        precio_costo = COALESCE(${body.precio_costo || null}, precio_costo),
        precio_venta = COALESCE(${body.precio_venta || null}, precio_venta),
        stock_minimo = COALESCE(${body.stock_minimo || null}, stock_minimo),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${req.params.id} AND enterprise_id = ${req.user!.enterpriseId}
      RETURNING *
    `;

    if (productos.length === 0) {
      res.status(404).json({ success: false, error: 'Producto no encontrado' });
      return;
    }

    res.json({ success: true, data: productos[0] });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Error al actualizar' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const sql = getDB();
    await sql`
      UPDATE productos SET activo = false
      WHERE id = ${req.params.id} AND enterprise_id = ${req.user!.enterpriseId}
    `;

    res.json({ success: true, message: 'Producto eliminado' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Error al eliminar' });
  }
});

export default router;
