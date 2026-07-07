# CajaDirecto

Sistema POS profesional para gestión de ventas e inventario.

## Características

- Punto de venta en tiempo real
- Gestión de inventario automático
- Códigos de barras
- Facturas y comprobantes
- Reportes de ventas
- Control multiusuario
- Auditoría de operaciones

## Tech Stack

**Backend:** Node.js 22 + Express + PostgreSQL + TypeScript
**Frontend:** React 18 + Vite + Tailwind CSS + Zustand

## Quick Start

```bash
npm install
npm run db:migrate -w apps/server
npm run db:seed -w apps/server
npm run dev
```

**Frontend:** http://localhost:5173
**Backend API:** http://localhost:3001/api/health

**Login Demo:**
- Email: admin@cajadirecto.cr
- Password: password123

## Setup Completo

1. **Descomprimir ZIP**
   ```bash
   unzip cajadirecto.zip
   cd cajadirecto
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar PostgreSQL**
   ```bash
   docker-compose up -d postgres
   ```

   O instalar localmente e ir a paso 4.

4. **Crear archivo .env**

   **apps/server/.env:**
   ```
   DATABASE_URL=postgresql://postgres:password@localhost:5432/minisuper
   PORT=3001
   NODE_ENV=development
   JWT_SECRET=tu_secreto_aleatorio_minimo_32_caracteres
   CORS_ORIGIN=http://localhost:5173
   ```

   **apps/client/.env:**
   ```
   VITE_API_URL=http://localhost:3001
   ```

5. **Migrar BD**
   ```bash
   npm run db:migrate -w apps/server
   npm run db:seed -w apps/server
   ```

6. **Iniciar desarrollo**
   ```bash
   npm run dev
   ```

## Estructura

```
cajadirecto/
├── apps/
│   ├── server/          (Backend Express)
│   │   └── src/
│   │       ├── routes/  (Endpoints)
│   │       ├── db/      (Migraciones)
│   │       ├── config/  (Configuración)
│   │       └── middleware/
│   │
│   └── client/          (Frontend React)
│       └── src/
│           ├── pages/
│           ├── components/
│           ├── store/
│           └── types/
```

## API Endpoints

**Auth:**
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario
- `GET /api/auth/me` - Datos del usuario

**Productos:**
- `GET /api/productos` - Listar productos
- `GET /api/productos/codigo/:codigo` - Buscar por código
- `POST /api/productos` - Crear producto
- `PUT /api/productos/:id` - Actualizar producto
- `DELETE /api/productos/:id` - Eliminar producto

**Facturas:**
- `GET /api/facturas` - Listar facturas
- `POST /api/facturas` - Crear factura
- `GET /api/facturas/:id` - Obtener factura
- `PUT /api/facturas/:id/anular` - Anular factura

## Deployment

Ver `RAILWAY_SETUP.md` para instrucciones de deploy en Railway.

## Desarrollo Local

Cambios en BD:
```bash
npm run db:migrate -w apps/server
```

Resetear datos:
```bash
npm run db:seed -w apps/server
```

## Fases Implementadas

✅ **Fase 1:** Setup inicial, autenticación, BD completa
⏳ **Fase 2:** Gestión avanzada de productos
⏳ **Fase 3:** Sistema POS completo
⏳ **Fase 4:** Inventario y movimientos
⏳ **Fase 5:** Facturación electrónica
⏳ **Fase 6:** Reportes avanzados
