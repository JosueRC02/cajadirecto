# 🚂 Setup en Railway - Guía Completa

Esta guía paso a paso para deployar MinisuPer POS en Railway.

## Paso 1: Crear cuenta en Railway

1. Ve a [railway.app](https://railway.app)
2. Haz click en "Start a New Project"
3. Elige "Deploy from GitHub"
4. Conecta tu cuenta de GitHub

## Paso 2: Crear el proyecto en Railway

1. Click en "New Project"
2. Elige "Provision PostgreSQL"
3. Espera a que se cree la BD
4. Verás un `DATABASE_URL` automático ✅

## Paso 3: Configurar variables de entorno

En el dashboard de Railway:

1. Ve a "Variables"
2. Haz click en "New Variable"
3. Añade estas variables:

```
PORT=3001
NODE_ENV=production
JWT_SECRET=tu_string_secreto_MINIMO_32_CARACTERES_aleatorios
CORS_ORIGIN=https://tu-frontend-railway.railway.app
```

El `DATABASE_URL` ya debe estar (de PostgreSQL).

## Paso 4: Conectar tu repositorio GitHub

1. En Railway, ve a "GitHub Repo"
2. Conecta el repositorio minisuper-pos
3. Selecciona rama `main`

## Paso 5: Configurar el build

Railway debería auto-detectar Node.js. Si no:

1. Ve a "Plugins" 
2. Añade "Node.js"

## Paso 6: Configurar el deploy

En "Settings":

- **Build Command**: `npm run build`
- **Start Command**: `npm start -w apps/server`
- **Root Directory**: (dejar vacío)

## Paso 7: Primera ejecución (Migraciones)

Primero necesitas ejecutar migraciones:

1. En el dashboard Railway, ve a "Logs"
2. Click en "Shell" (parte arriba)
3. Ejecuta:

```bash
npm run db:migrate -w apps/server
```

Verás mensajes confirmando tablas creadas.

## Paso 8: Cargar datos de prueba

En el mismo shell:

```bash
npm run db:seed -w apps/server
```

Deberías ver:
```
✅ Seed completado exitosamente
   ✓ 1 Empresa
   ✓ 2 Usuarios
   ✓ 5 Categorías
   ✓ 10 Productos
   ✓ 2 Clientes
```

## Paso 9: Hacer push a GitHub

```bash
git add .
git commit -m "Initial commit: Fase 1 setup"
git push origin main
```

Railway automáticamente:
1. Detectará los cambios
2. Construirá el backend
3. Desplegará en producción

## Paso 10: Deploy del Frontend

Para el frontend, tienes 2 opciones:

### Opción A: Railway (Recomendado)

1. En el mismo proyecto Railway
2. Click en "New Service"
3. Elige "GitHub"
4. Selecciona el mismo repo
5. En "Settings":
   - **Root Directory**: `apps/client`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm install -g serve && serve -s dist -l 5173`
   - **Port**: 5173

6. Añade variable de entorno:
```
VITE_API_URL=https://tu-backend-railway.railway.app
```

### Opción B: Vercel (Alternativa)

```bash
npm i -g vercel
cd apps/client
vercel
```

## Verificar que funciona

### Verificar Backend
```
https://tu-backend-railway.railway.app/api/health
```

Deberías ver:
```json
{
  "status": "ok",
  "timestamp": "2024-...",
  "environment": "production"
}
```

### Verificar Frontend
```
https://tu-frontend-railway.railway.app
```

Deberías ver la pantalla de login.

## Login en Producción

Email: `admin@minisuper.cr`
Password: `password123`

(Cambia esto después en la BD por seguridad)

## 🔐 Seguridad en Producción

### 1. Cambiar JWT_SECRET
```
Genera uno: openssl rand -base64 32
```

### 2. Cambiar contraseña admin
1. Login con admin@minisuper.cr
2. (Feature próxima fase)

O via SQL en Railway:
```sql
UPDATE users 
SET password_hash = '$2a$10...' 
WHERE email = 'admin@minisuper.cr';
```

### 3. Habilitar HTTPS
Railway lo hace automáticamente ✅

### 4. Configurar backups
En Railway > PostgreSQL > Settings > Backups > Enable

## 📊 Monitorear en Producción

Railway proporciona:
- Logs en tiempo real
- Métricas de CPU/Memoria
- Database stats
- Error tracking

## 🚨 Troubleshooting

### "Cannot find module"
```bash
# En Railway Shell
npm install
npm run build
```

### "Database connection failed"
1. Verifica `DATABASE_URL` en Variables
2. Restart los servicios

### "CORS error en frontend"
Verifica que `CORS_ORIGIN` en backend sea la URL correcta del frontend.

### "502 Bad Gateway"
Probablemente error en el servidor. Ver logs:
```
Railway > Backend Service > Logs
```

## 🆚 URLs finales

- **Backend API**: `https://minisuper-pos-backend.railway.app`
- **Frontend**: `https://minisuper-pos-frontend.railway.app`
- **BD PostgreSQL**: `postgresql://user:pass@...railway.internal:5432/railway`

## Próximos pasos

Con esto ya tienes Fase 1 en producción. 

Continúa con **Fase 2: Gestión de Productos** siguiendo los archivos en `/docs`.

¡Felicidades! 🎉
