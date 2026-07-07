import { Layout } from '@/components/Layout';
import { TrendingUp, ShoppingCart, Users, FileText } from 'lucide-react';

export function Dashboard() {
  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>

        {/* Cards de resumen */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card
            icon={<ShoppingCart size={24} />}
            title="Ventas Hoy"
            value="₡245,350"
            change="+12.5%"
            color="blue"
          />
          <Card
            icon={<Users size={24} />}
            title="Clientes"
            value="156"
            change="+8 nuevos"
            color="green"
          />
          <Card
            icon={<FileText size={24} />}
            title="Facturas"
            value="42"
            change="Hoy"
            color="purple"
          />
          <Card
            icon={<TrendingUp size={24} />}
            title="Promedio Ticket"
            value="₡5,841"
            change="-2.1%"
            color="orange"
          />
        </div>

        {/* Gráficos placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Ventas por Hora
            </h2>
            <div className="h-64 bg-gradient-to-br from-slate-100 to-slate-50 rounded flex items-center justify-center text-slate-500">
              Gráfico de línea (próxima fase)
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">
              Top Productos
            </h2>
            <div className="space-y-3">
              {['Leche Integral 1L', 'Arroz 1kg', 'Frijoles 1kg'].map((producto, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-slate-700">{producto}</span>
                  <span className="text-blue-600 font-semibold">{(i + 1) * 45} unidades</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Últimas transacciones */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Últimas Transacciones
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200">
                <tr>
                  <th className="text-left py-2 px-4">Factura</th>
                  <th className="text-left py-2 px-4">Cliente</th>
                  <th className="text-left py-2 px-4">Hora</th>
                  <th className="text-right py-2 px-4">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-blue-600">FAC-00{i}</td>
                    <td className="py-3 px-4">Cliente {i}</td>
                    <td className="py-3 px-4">10:{15 + i}:00</td>
                    <td className="py-3 px-4 text-right font-semibold">₡{(5000 + i * 1000).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}

interface CardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  change: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

function Card({ icon, title, value, change, color }: CardProps) {
  const bgColors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className={`inline-block p-3 rounded-lg ${bgColors[color]} mb-4`}>
        {icon}
      </div>
      <h3 className="text-gray-600 text-sm font-medium">{title}</h3>
      <p className="text-2xl font-bold text-slate-800 mt-2">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{change}</p>
    </div>
  );
}
