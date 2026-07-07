import { Router, Request, Response } from 'express';
import { getDB } from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { Factura } from '../types/index.js';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

router.use(authenticateToken);

const crearFacturaSchema = z.object({
  cliente_id: z.string().uuid().optional(),
  tipo_pago: z.string().default('EFECTIVO'),
  lineas: z.array(
    z.object({
      producto_id: z.string().uuid(),
      cantidad: z.number().positive(),
      descuento_unitario: z.number().default(0),
    })
  ),
});

router.get('/', async (req: Request, res: Response) => {
  try {
    const sql = getDB();
    const facturas = await sql<Factura[]>`
      SELECT * FROM facturas
      WHERE enterprise_id = ${req.user!.enterpriseId}
      ORDER BY created_at DESC
      LIMIT 50
    `;

    res.json({ success: true, data: facturas });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Error al obtener facturas' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const body = crearFacturaSchema.parse(req.body);
    const sql = getDB();

    const productos = await sql`
      SELECT id, precio_venta, aplica_iva FROM productos
      WHERE enterprise_id = ${req.user!.enterpriseId}
      AND id = ANY(${body.lineas.map((l) => l.producto_id)})
    `;

    if (productos.length !== body.lineas.length) {
      res.status(400).json({ success: false, error: 'Algún producto no existe' });
      return;
    }

    let subtotal = 0;
    let impuesto_total = 0;
    const ivaRate = 0.13;

    for (const linea of body.lineas) {
      const producto = productos.find((p: any) => p.id === linea.producto_id);
      if (!producto) continue;

      const lineSubtotal = linea.cantidad * (producto.precio_venta - linea.descuento_unitario);
      subtotal += lineSubtotal;

      if (producto.aplica_iva) {
        impuesto_total += lineSubtotal * ivaRate;
      }
    }

    const total = subtotal + impuesto_total;
    const numeroFactura = `FAC-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const facturas = await sql`
      INSERT INTO facturas 
      (id, enterprise_id, usuario_id, cliente_id, numero_factura, tipo_pago, subtotal, impuesto_total, total, moneda)
      VALUES (${uuidv4()}, ${req.user!.enterpriseId}, ${req.user!.userId}, ${body.cliente_id || null}, ${numeroFactura}, ${body.tipo_pago}, ${subtotal}, ${impuesto_total}, ${total}, 'CRC')
      RETURNING *
    `;

    const facturaId = facturas[0].id;

    for (const linea of body.lineas) {
      const producto = productos.find((p: any) => p.id === linea.producto_id);
      const precioUnitario = producto.precio_venta - linea.descuento_unitario;
      const lineSubtotal = linea.cantidad * precioUnitario;
      const lineImpuesto = producto.aplica_iva ? lineSubtotal * ivaRate : 0;

      await sql`
        INSERT INTO lineas_factura 
        (factura_id, producto_id, cantidad, precio_unitario, subtotal, impuesto, total, descuento_unitario)
        VALUES (${facturaId}, ${linea.producto_id}, ${linea.cantidad}, ${precioUnitario}, ${lineSubtotal}, ${lineImpuesto}, ${lineSubtotal + lineImpuesto}, ${linea.descuento_unitario})
      `;

      await sql`
        UPDATE productos SET stock = stock - ${linea.cantidad}
        WHERE id = ${linea.producto_id}
      `;

      await sql`
        INSERT INTO movimientos_inventario 
        (enterprise_id, producto_id, usuario_id, tipo_movimiento, cantidad, referencia)
        VALUES (${req.user!.enterpriseId}, ${linea.producto_id}, ${req.user!.userId}, 'VENTA', ${linea.cantidad * -1}, ${numeroFactura})
      `;
    }

    res.status(201).json({ success: true, data: facturas[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'Validación fallida' });
      return;
    }
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Error al crear factura' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const sql = getDB();
    const facturas = await sql`
      SELECT * FROM facturas
      WHERE id = ${req.params.id} AND enterprise_id = ${req.user!.enterpriseId}
    `;

    if (facturas.length === 0) {
      res.status(404).json({ success: false, error: 'Factura no encontrada' });
      return;
    }

    const lineas = await sql`
      SELECT lf.*, p.nombre FROM lineas_factura lf
      JOIN productos p ON lf.producto_id = p.id
      WHERE lf.factura_id = ${req.params.id}
    `;

    res.json({ success: true, data: { ...facturas[0], lineas } });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Error al obtener factura' });
  }
});

router.put('/:id/anular', async (req: Request, res: Response) => {
  try {
    const sql = getDB();
    
    const facturas = await sql`
      UPDATE facturas SET estado = 'ANULADA'
      WHERE id = ${req.params.id} AND enterprise_id = ${req.user!.enterpriseId}
      RETURNING *
    `;

    if (facturas.length === 0) {
      res.status(404).json({ success: false, error: 'Factura no encontrada' });
      return;
    }

    res.json({ success: true, data: facturas[0] });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Error al anular factura' });
  }
});

export default router;
