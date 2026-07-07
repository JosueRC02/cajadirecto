import { initializeDB, getDB, closeDB } from '../config/database.js';
import { hashPassword } from '../utils/auth.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Popula la BD con datos de prueba
 */
async function seed() {
  try {
    console.log('🌱 Iniciando seed de datos...');

    await initializeDB();
    const sql = getDB();

    const enterpriseId = uuidv4();
    const passwordHash = await hashPassword('password123');

    await sql`
      INSERT INTO enterprises (id, nombre, cedula_juridica, email, telefono, direccion, moneda, iva_porcentaje)
      VALUES (
        ${enterpriseId},
        'Negocio Demo',
        '3-101-123456',
        'admin@cajadirecto.cr',
        '+506 2234-5678',
        'San José, Costa Rica',
        'CRC',
        13.00
      )
      ON CONFLICT (cedula_juridica) DO NOTHING
    `;

    // 2. Crear usuarios de prueba
    const adminUserId = uuidv4();
    const vendedor1UserId = uuidv4();

    await sql`
      INSERT INTO users (id, enterprise_id, nombre, email, password_hash, rol)
      VALUES 
        (${adminUserId}, ${enterpriseId}, 'Admin Test', 'admin@minisuper.cr', ${passwordHash}, 'admin'),
        (${vendedor1UserId}, ${enterpriseId}, 'Juan Vendedor', 'juan@minisuper.cr', ${passwordHash}, 'vendedor')
      ON CONFLICT (enterprise_id, email) DO NOTHING
    `;

    // 3. Crear categorías
    const categories = ['Abarrotes', 'Bebidas', 'Lácteos', 'Frutas y Verduras', 'Higiene'];
    const categoryIds: string[] = [];

    for (const categoria of categories) {
      const catId = uuidv4();
      categoryIds.push(catId);
      
      await sql`
        INSERT INTO categorias (id, enterprise_id, nombre)
        VALUES (${catId}, ${enterpriseId}, ${categoria})
        ON CONFLICT (enterprise_id, nombre) DO NOTHING
      `;
    }

    // 4. Crear productos de prueba
    const productosData = [
      {
        codigo_barra: '4006067000127',
        nombre: 'Arroz 1kg',
        categoria: 'Abarrotes',
        precio_costo: 1800,
        precio_venta: 2500,
        stock: 50,
      },
      {
        codigo_barra: '4006067000128',
        nombre: 'Frijoles 1kg',
        categoria: 'Abarrotes',
        precio_costo: 2000,
        precio_venta: 2800,
        stock: 40,
      },
      {
        codigo_barra: '4006067000129',
        nombre: 'Leche Integral 1L',
        categoria: 'Lácteos',
        precio_costo: 1500,
        precio_venta: 2000,
        stock: 60,
      },
      {
        codigo_barra: '4006067000130',
        nombre: 'Queso Fresco 500g',
        categoria: 'Lácteos',
        precio_costo: 3500,
        precio_venta: 5000,
        stock: 25,
      },
      {
        codigo_barra: '4006067000131',
        nombre: 'Coca Cola 2.5L',
        categoria: 'Bebidas',
        precio_costo: 1800,
        precio_venta: 2500,
        stock: 80,
      },
      {
        codigo_barra: '4006067000132',
        nombre: 'Cerveza Imperial Pack 6',
        categoria: 'Bebidas',
        precio_costo: 3200,
        precio_venta: 4500,
        stock: 30,
      },
      {
        codigo_barra: '4006067000133',
        nombre: 'Tomate Rojo kg',
        categoria: 'Frutas y Verduras',
        precio_costo: 500,
        precio_venta: 1000,
        stock: 100,
      },
      {
        codigo_barra: '4006067000134',
        nombre: 'Cebolla kg',
        categoria: 'Frutas y Verduras',
        precio_costo: 400,
        precio_venta: 800,
        stock: 80,
      },
      {
        codigo_barra: '4006067000135',
        nombre: 'Jabón Líquido 1L',
        categoria: 'Higiene',
        precio_costo: 1000,
        precio_venta: 1500,
        stock: 50,
      },
      {
        codigo_barra: '4006067000136',
        nombre: 'Papel Higiénico 4 pack',
        categoria: 'Higiene',
        precio_costo: 2000,
        precio_venta: 3000,
        stock: 70,
      },
    ];

    for (const prod of productosData) {
      const prodId = uuidv4();
      const catId = categoryIds[categories.indexOf(prod.categoria)];

      await sql`
        INSERT INTO productos (
          id, enterprise_id, categoria_id, codigo_barra, nombre,
          precio_costo, precio_venta, aplica_iva, stock, stock_minimo
        )
        VALUES (
          ${prodId}, ${enterpriseId}, ${catId}, ${prod.codigo_barra}, ${prod.nombre},
          ${prod.precio_costo}, ${prod.precio_venta}, true, ${prod.stock}, 10
        )
        ON CONFLICT (enterprise_id, codigo_barra) DO NOTHING
      `;
    }

    // 5. Crear clientes de prueba
    const clientesData = [
      {
        nombre: 'Cliente Consumidor Final',
        cedula_fisica: '1-234-567890',
      },
      {
        nombre: 'Restaurante El Típico',
        cedula_juridica: '3-456-789012',
      },
    ];

    for (const cliente of clientesData) {
      await sql`
        INSERT INTO clientes (
          id, enterprise_id, nombre, cedula_fisica, cedula_juridica
        )
        VALUES (
          ${uuidv4()}, ${enterpriseId}, ${cliente.nombre}, 
          ${cliente.cedula_fisica || null}, ${cliente.cedula_juridica || null}
        )
        ON CONFLICT (enterprise_id, nombre) DO NOTHING
      `;
    }

    console.log('✅ Seed completado exitosamente');
    console.log(`\n📊 Datos cargados:`);
    console.log(`   ✓ 1 Empresa`);
    console.log(`   ✓ 2 Usuarios`);
    console.log(`   ✓ ${categories.length} Categorías`);
    console.log(`   ✓ ${productosData.length} Productos`);
    console.log(`   ✓ ${clientesData.length} Clientes`);
    console.log(`\n🔐 Credenciales de prueba:`);
    console.log(`   Email: admin@minisuper.cr`);
    console.log(`   Password: password123`);

    await closeDB();
  } catch (error) {
    console.error('❌ Error en seed:', error);
    await closeDB();
    process.exit(1);
  }
}

seed();
