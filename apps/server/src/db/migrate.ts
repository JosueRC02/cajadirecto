import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDB, getDB, closeDB } from '../config/database.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Ejecuta las migraciones de BD
 */
async function runMigrations() {
  try {
    console.log('🔄 Iniciando migraciones...');
    
    await initializeDB();
    const sql = getDB();

    // Leer schema.sql
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = await fs.readFile(schemaPath, 'utf-8');

    // Dividir en sentencias (simple, puede mejorar)
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s && !s.startsWith('--'));

    let executed = 0;
    for (const statement of statements) {
      try {
        await sql.unsafe(statement);
        executed++;
      } catch (error: any) {
        // Ignorar errores de "ya existe" (ERROR 23505, etc)
        if (error.message && error.message.includes('already exists')) {
          console.log(`⚠️  ${statement.substring(0, 50)}... (ya existe)`);
        } else {
          console.error(`❌ Error en: ${statement.substring(0, 50)}...`);
          console.error(error.message);
          // No salir en error, continuar con otras migraciones
        }
      }
    }

    console.log(`✅ Migraciones completadas: ${executed}/${statements.length} sentencias`);
    
    // Verificar tablas
    const tables = await sql`
      SELECT tablename FROM pg_tables 
      WHERE schemaname = 'public'
      ORDER BY tablename
    `;

    console.log(`\n📊 Tablas creadas (${tables.length}):`);
    tables.forEach((t: any) => {
      console.log(`   ✓ ${t.tablename}`);
    });

    await closeDB();
  } catch (error) {
    console.error('❌ Error fatal en migraciones:', error);
    await closeDB();
    process.exit(1);
  }
}

runMigrations();
