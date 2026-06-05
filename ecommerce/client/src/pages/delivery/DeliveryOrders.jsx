import { useEffect, useState } from 'react';
import { CheckCircle, MapPin, Phone, User } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { formatPrice } from '../../utils/helpers';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const DeliveryOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');

  const fetchOrders = () => {
    const endpoint = tab === 'active' ? '/delivery/my-deliveries' : '/delivery/history';
    setLoading(true);
    axiosInstance.get(endpoint)
      .then((res) => setOrders(res.data.orders))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [tab]);

  const markDelivered = async (orderId) => {
    try {
      await axiosInstance.put(`/delivery/${orderId}/delivered`);
      toast.success('Order marked as delivered!');
      fetchOrders();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Deliveries</h1>
      <div className="flex gap-4 mb-6">
        <button onClick={() => setTab('active')} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === 'active' ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>Active</button>
        <button onClick={() => setTab('history')} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === 'history' ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>History</button>
      </div>

      {loading ? <Loader /> : orders.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No deliveries found</div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="card p-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-bold">#{order._id.slice(-8)}</span>
                    <span className="text-xs px-2 py-1 bg-gray-100 rounded-full capitalize">{order.orderStatus}</span>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p className="flex items-center gap-2"><User size={14} /> {order.user?.name}</p>
                    <p className="flex items-center gap-2"><Phone size={14} /> {order.shippingAddress?.phone}</p>
                    <p className="flex items-center gap-2"><MapPin size={14} /> {order.shippingAddress?.street}, {order.shippingAddress?.city}</p>
                  </div>
                  <div className="mt-3">
                    {order.items?.map((item, idx) => (
                      <p key={idx} className="text-sm">{item.name} × {item.quantity}</p>
                    ))}
                  </div>
                  <p className="mt-2 font-bold text-primary-600">{formatPrice(order.totalAmount)}</p>
                </div>
                {tab === 'active' && (
                  <button onClick={() => markDelivered(order._id)} className="btn-primary flex items-center gap-2 whitespace-nowrap">
                    <CheckCircle size={18} /> Mark Delivered
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DeliveryOrders;
