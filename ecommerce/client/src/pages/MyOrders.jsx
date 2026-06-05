import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { formatPrice, formatDate } from '../utils/helpers';
import Badge from '../components/common/Badge';
import Loader from '../components/common/Loader';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/orders/my-orders')
      .then((res) => setOrders(res.data.orders))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullScreen />;

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <Package size={64} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
        <p className="text-gray-500 mb-6">Start shopping to see your orders here</p>
        <Link to="/products" className="btn-primary">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="card p-4 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <p className="font-medium">#{order._id.slice(-8).toUpperCase()}</p>
                  <Badge status={order.orderStatus} />
                </div>
                <p className="text-sm text-gray-500 mt-1">{formatDate(order.createdAt)}</p>
                <p className="text-sm mt-1">{order.items.length} item(s)</p>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-bold text-primary-600">{formatPrice(order.totalAmount)}</p>
                <Link to={`/orders/${order._id}`} className="btn-outline text-sm">Track Order</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyOrders;
