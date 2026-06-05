import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import axiosInstance from '../../api/axiosInstance';
import { formatPrice } from '../../utils/helpers';
import Loader from '../../components/common/Loader';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6B7280'];

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/users/analytics')
      .then((res) => setAnalytics(res.data.analytics))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullScreen />;

  const revenueData = analytics?.revenueByMonth?.map((item) => ({
    name: `${item._id.month}/${item._id.year}`,
    revenue: item.revenue,
    orders: item.orders,
  })) || [];

  const statusData = analytics?.statusBreakdown?.map((item) => ({
    name: item._id,
    value: item.count,
  })) || [];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Analytics</h1>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
        <div className="card p-4"><p className="text-sm text-gray-500">Total Sales</p><p className="text-2xl font-bold">{formatPrice(analytics?.totalSales || 0)}</p></div>
        <div className="card p-4"><p className="text-sm text-gray-500">Total Orders</p><p className="text-2xl font-bold">{analytics?.totalOrders || 0}</p></div>
        <div className="card p-4"><p className="text-sm text-gray-500">Total Users</p><p className="text-2xl font-bold">{analytics?.totalUsers || 0}</p></div>
        <div className="card p-4"><p className="text-sm text-gray-500">Products</p><p className="text-2xl font-bold">{analytics?.totalProducts || 0}</p></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Monthly Revenue</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(val) => formatPrice(val)} />
              <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Order Status Breakdown</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {statusData.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Top Products</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="text-left py-3">Product</th>
              <th className="text-right py-3">Units Sold</th>
              <th className="text-right py-3">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {analytics?.topProducts?.map((product, idx) => (
              <tr key={idx} className="border-b border-gray-50">
                <td className="py-3">{product.name}</td>
                <td className="py-3 text-right">{product.totalSold}</td>
                <td className="py-3 text-right font-medium">{formatPrice(product.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminAnalytics;
