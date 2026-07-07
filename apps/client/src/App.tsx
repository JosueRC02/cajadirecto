import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';

function App() {
  const { user } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta pública: Login */}
        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <Login />}
        />

        {/* Rutas protegidas */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Placeholder para futuras rutas */}
        <Route
          path="/pos"
          element={
            <ProtectedRoute>
              <div className="flex items-center justify-center h-screen">
                <h1 className="text-4xl font-bold">POS - Próximamente</h1>
              </div>
            </ProtectedRoute>
          }
        />

        <Route
          path="/productos"
          element={
            <ProtectedRoute>
              <div className="flex items-center justify-center h-screen">
                <h1 className="text-4xl font-bold">Productos - Próximamente</h1>
              </div>
            </ProtectedRoute>
          }
        />

        <Route
          path="/clientes"
          element={
            <ProtectedRoute>
              <div className="flex items-center justify-center h-screen">
                <h1 className="text-4xl font-bold">Clientes - Próximamente</h1>
              </div>
            </ProtectedRoute>
          }
        />

        <Route
          path="/facturas"
          element={
            <ProtectedRoute>
              <div className="flex items-center justify-center h-screen">
                <h1 className="text-4xl font-bold">Facturas - Próximamente</h1>
              </div>
            </ProtectedRoute>
          }
        />

        <Route
          path="/reportes"
          element={
            <ProtectedRoute>
              <div className="flex items-center justify-center h-screen">
                <h1 className="text-4xl font-bold">Reportes - Próximamente</h1>
              </div>
            </ProtectedRoute>
          }
        />

        <Route
          path="/unauthorized"
          element={
            <div className="flex items-center justify-center h-screen">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-red-600">403</h1>
                <p className="text-xl text-gray-600 mt-2">No tienes permiso para acceder</p>
              </div>
            </div>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
