import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle, Clock } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import Loader from '../../components/common/Loader';

const DeliveryDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/delivery/dashboard')
      .then((res) => setStats(res.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullScreen />;

  const cards = [
    { label: "Today's Deliveries", value: stats?.todayDeliveries || 0, icon: CheckCircle, color: 'text-green-500' },
    { label: 'Pending', value: stats?.pendingDeliveries || 0, icon: Clock, color: 'text-yellow-500' },
    { label: 'Total Deliveries', value: stats?.totalDeliveries || 0, icon: Package, color: 'text-blue-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Delivery Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="card p-6">
            <div className="flex items-center gap-4">
              <card.icon size={32} className={card.color} />
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold">{card.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Active Deliveries</h2>
          <Link to="/delivery/orders" className="text-primary-500 text-sm">View All →</Link>
        </div>
        {stats?.recentOrders?.length === 0 ? (
          <p className="text-gray-500">No active deliveries</p>
        ) : (
          <div className="space-y-3">
            {stats?.recentOrders?.map((order) => (
              <div key={order._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <p className="font-medium">#{order._id.slice(-8)}</p>
                  <p className="text-sm text-gray-500">{order.user?.name} - {order.shippingAddress?.city}</p>
                </div>
                <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full capitalize">{order.orderStatus}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;
