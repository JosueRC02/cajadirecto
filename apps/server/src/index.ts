import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from 'dotenv';
import { initializeDB, closeDB } from './config/database.js';
import { errorHandler } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import productosRoutes from './routes/productos.js';
import facturasRoutes from './routes/facturas.js';

config();

const app: Express = express();
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

// Middlewares de seguridad
app.use(helmet());
app.use(cors({
  origin: CORS_ORIGIN,
  credentials: true,
  optionsSuccessStatus: 200,
}));

// Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Logging simple
app.use((req, express, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
  });
});

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/facturas', facturasRoutes);

// 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada',
    path: req.path,
  });
});

// Error handler
app.use(errorHandler);

/**
 * Inicia el servidor
 */
async function start() {
  try {
    // Inicializar BD
    await initializeDB();
    
    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════╗
║  CajaDirecto - Sistema iniciado                        ║
║  Ambiente: ${NODE_ENV.padEnd(40)} ║
║  Puerto: ${String(PORT).padEnd(48)} ║
║  API: http://localhost:${PORT}/api/health           ║
║  CORS: ${CORS_ORIGIN.padEnd(45)} ║
╚════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Error al iniciar servidor:', error);
    process.exit(1);
  }
}

// Manejo de señales
process.on('SIGINT', async () => {
  console.log('\n🛑 Deteniendo servidor...');
  await closeDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Deteniendo servidor...');
  await closeDB();
  process.exit(0);
});

start();
