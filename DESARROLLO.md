# Guía de Desarrollo Local

## Requerimientos

- Node.js 22+
- PostgreSQL 16 (o Docker)
- npm

## Setup Inicial

```bash
npm install
```

## Base de Datos

### Opción 1: Docker (Recomendado)
```bash
docker-compose up -d
```

### Opción 2: PostgreSQL Local
```bash
createdb -U postgres minisuper
```

Luego actualizar `DATABASE_URL` en `.env`

## Configuración

**apps/server/.env:**
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/minisuper
PORT=3001
NODE_ENV=development
JWT_SECRET=tu_secreto_minimo_32_caracteres_aleatorio
CORS_ORIGIN=http://localhost:5173
TIMEZONE=America/Costa_Rica
MONEDA_PRINCIPAL=CRC
IVA_PORCENTAJE=13
```

**apps/client/.env:**
```
VITE_API_URL=http://localhost:3001
VITE_APP_NAME=CajaDirecto
```

## Migraciones

```bash
npm run db:migrate -w apps/server
```

## Datos de Prueba

```bash
npm run db:seed -w apps/server
```

Credenciales:
- Email: admin@cajadirecto.cr
- Password: password123

## Desarrollo

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Estructura de Carpetas

```
apps/server/src/
├── routes/          Endpoints API
├── middleware/      Auth, validaciones
├── db/              Migraciones, seeds
├── config/          Configuración BD
├── types/           TypeScript types
└── utils/           Helpers (auth, etc)

apps/client/src/
├── pages/           Páginas principales
├── components/      Componentes reutilizables
├── store/           Zustand stores
├── services/        API calls
├── config/          Constantes
└── types/           TypeScript types
```

## Agregar Nueva Ruta API

1. Crear archivo en `apps/server/src/routes/nombre.ts`
2. Importar en `apps/server/src/index.ts`
3. Agregar `app.use('/api/nombre', nombreRoutes)`

## Agregar Nueva Página Frontend

1. Crear archivo en `apps/client/src/pages/Nombre.tsx`
2. Agregar ruta en `apps/client/src/App.tsx`
3. Agregar navegación en `Layout.tsx` si es necesario

## Build

Backend:
```bash
npm run build -w apps/server
npm start -w apps/server
```

Frontend:
```bash
npm run build -w apps/client
```

Salida en `apps/client/dist/`

## Notas

- JWT_SECRET: Usar `openssl rand -base64 32` para generar uno seguro
- Cambios en schema.sql requieren `npm run db:migrate`
- Los tipos TypeScript deben estar sincronizados entre backend y frontend
- Las migraciones son de una sola dirección (siempre hacia adelante)
