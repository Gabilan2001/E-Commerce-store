import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, ShoppingBag, DollarSign, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axiosInstance from '../../api/axiosInstance';
import { formatPrice } from '../../utils/helpers';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/users/dashboard')
      .then((res) => setStats(res.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullScreen />;

  const chartData = stats?.monthlyRevenue?.map((item) => ({
    name: `${item._id.month}/${item._id.year}`,
    revenue: item.revenue,
  })) || [];

  const cards = [
    { label: 'Total Sales', value: formatPrice(stats?.totalSales || 0), icon: DollarSign, color: 'bg-green-500' },
    { label: 'Total Orders', value: stats?.totalOrders || 0, icon: ShoppingBag, color: 'bg-blue-500' },
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'bg-purple-500' },
    { label: 'Products', value: '-', icon: Package, color: 'bg-orange-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold mt-1">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg text-white`}>
                <card.icon size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">Revenue Overview</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(val) => formatPrice(val)} />
            <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>
        {stats?.recentOrders?.length === 0 ? (
          <p className="text-gray-500">No orders yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3">Order</th>
                  <th className="text-left py-3">Customer</th>
                  <th className="text-left py-3">Status</th>
                  <th className="text-right py-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentOrders?.map((order) => (
                  <tr key={order._id} className="border-b border-gray-50">
                    <td className="py-3">
                      <Link to={`/admin/orders/${order._id}`} className="text-primary-500 hover:underline">
                        #{order._id.slice(-8)}
                      </Link>
                    </td>
                    <td className="py-3">{order.user?.name}</td>
                    <td className="py-3"><Badge status={order.orderStatus} /></td>
                    <td className="py-3 text-right font-medium">{formatPrice(order.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
