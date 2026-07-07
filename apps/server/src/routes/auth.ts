import { Router, Request, Response } from 'express';
import { getDB } from '../config/database.js';
import { 
  hashPassword, 
  comparePassword, 
  generateToken 
} from '../utils/auth.js';
import { authenticateToken } from '../middleware/auth.js';
import { LoginRequest, ApiResponse, User } from '../types/index.js';
import { z } from 'zod';

const router = Router();

// Schemas de validación
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  nombre: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
  cedula_juridica: z.string(),
  nombre_empresa: z.string().min(3),
});

/**
 * POST /api/auth/login
 * Inicia sesión un usuario
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const body = loginSchema.parse(req.body);
    const sql = getDB();

    // Buscar usuario
    const users = await sql<User[]>`
      SELECT u.* FROM users u
      WHERE u.email = ${body.email} AND u.activo = true
    `;

    if (users.length === 0) {
      res.status(401).json({
        success: false,
        error: 'Email o contraseña incorrectos',
      } as ApiResponse<null>);
      return;
    }

    const user = users[0];

    // Verificar contraseña
    const passwordValid = await comparePassword(
      body.password,
      user.password_hash
    );

    if (!passwordValid) {
      res.status(401).json({
        success: false,
        error: 'Email o contraseña incorrectos',
      } as ApiResponse<null>);
      return;
    }

    // Actualizar último login
    await sql`
      UPDATE users 
      SET ultimo_login = CURRENT_TIMESTAMP
      WHERE id = ${user.id}
    `;

    // Generar token
    const token = generateToken({
      userId: user.id,
      enterpriseId: user.enterprise_id,
      rol: user.rol,
      email: user.email,
    });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          nombre: user.nombre,
          email: user.email,
          rol: user.rol,
          enterprise_id: user.enterprise_id,
        },
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: 'Validación fallida',
      } as ApiResponse<null>);
      return;
    }

    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
    } as ApiResponse<null>);
  }
});

/**
 * POST /api/auth/register
 * Registra un nuevo usuario (solo primer admin)
 */
router.post('/register', async (req: Request, res: Response) => {
  try {
    const body = registerSchema.parse(req.body);
    const sql = getDB();

    // Verificar si ya existe empresa
    const existingEnterprises = await sql`
      SELECT id FROM enterprises 
      WHERE cedula_juridica = ${body.cedula_juridica}
    `;

    if (existingEnterprises.length > 0) {
      res.status(400).json({
        success: false,
        error: 'La empresa ya está registrada',
      } as ApiResponse<null>);
      return;
    }

    // Hash de contraseña
    const passwordHash = await hashPassword(body.password);

    // Crear empresa
    const enterprises = await sql`
      INSERT INTO enterprises (nombre, cedula_juridica, email)
      VALUES (${body.nombre_empresa}, ${body.cedula_juridica}, ${body.email})
      RETURNING id
    `;

    const enterpriseId = enterprises[0].id;

    // Crear usuario admin
    const users = await sql`
      INSERT INTO users (enterprise_id, nombre, email, password_hash, rol)
      VALUES (${enterpriseId}, ${body.nombre}, ${body.email}, ${passwordHash}, 'admin')
      RETURNING id, nombre, email, rol, enterprise_id
    `;

    const user = users[0];

    // Generar token
    const token = generateToken({
      userId: user.id,
      enterpriseId: user.enterprise_id,
      rol: user.rol,
      email: user.email,
    });

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          nombre: user.nombre,
          email: user.email,
          rol: user.rol,
          enterprise_id: user.enterprise_id,
        },
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: 'Validación fallida',
      } as ApiResponse<null>);
      return;
    }

    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
    } as ApiResponse<null>);
  }
});

/**
 * GET /api/auth/me
 * Obtiene datos del usuario actual
 */
router.get('/me', authenticateToken, async (req: Request, res: Response) => {
  try {
    const sql = getDB();

    const users = await sql`
      SELECT id, nombre, email, rol, enterprise_id
      FROM users
      WHERE id = ${req.user!.userId}
    `;

    if (users.length === 0) {
      res.status(404).json({
        success: false,
        error: 'Usuario no encontrado',
      });
      return;
    }

    res.json({
      success: true,
      data: users[0],
    });
  } catch (error) {
    console.error('Error en /me:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
    });
  }
});

export default router;
