import postgres from 'postgres';
import { config } from 'dotenv';

config();

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL no está definida');
}

// Pool de conexiones a PostgreSQL
let sql: postgres.Sql;

export function getDB() {
  if (!sql) {
    sql = postgres(process.env.DATABASE_URL!);
  }
  return sql;
}

export async function initializeDB() {
  try {
    const sql = getDB();
    
    // Verificar conexión
    const result = await sql`SELECT 1 as test`;
    console.log('✅ Conexión a BD exitosa');
    
    return sql;
  } catch (error) {
    console.error('❌ Error al conectar a la BD:', error);
    throw error;
  }
}

export async function closeDB() {
  if (sql) {
    await sql.end();
  }
}

// Tipos para TypeScript
export type Database = postgres.Sql;
export type QueryResult<T = any> = T[];
