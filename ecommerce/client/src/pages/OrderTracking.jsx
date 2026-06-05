import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Check, Package, Truck, Home } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { formatPrice, formatDate, ORDER_STATUS_STEPS, getStatusIndex } from '../utils/helpers';
import Badge from '../components/common/Badge';
import Loader from '../components/common/Loader';

const statusIcons = {
  pending: Package,
  confirmed: Check,
  processing: Package,
  shipped: Truck,
  delivered: Home,
};

const OrderTracking = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get(`/orders/${id}`)
      .then((res) => setOrder(res.data.order))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader fullScreen />;
  if (!order) return <div className="text-center py-16">Order not found</div>;

  const currentIndex = getStatusIndex(order.orderStatus);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="text-gray-500 text-sm">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <Badge status={order.orderStatus} />
      </div>

      {order.orderStatus !== 'cancelled' && (
        <div className="card p-6 mb-8">
          <div className="flex justify-between relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200">
              <div
                className="h-full bg-primary-500 transition-all"
                style={{ width: `${(currentIndex / (ORDER_STATUS_STEPS.length - 1)) * 100}%` }}
              />
            </div>
            {ORDER_STATUS_STEPS.map((step, idx) => {
              const Icon = statusIcons[step] || Package;
              const isActive = idx <= currentIndex;
              return (
                <div key={step} className="flex flex-col items-center relative z-10">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isActive ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                    <Icon size={18} />
                  </div>
                  <span className={`text-xs mt-2 capitalize ${isActive ? 'text-primary-600 font-medium' : 'text-gray-400'}`}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {order.deliveryPerson && (
        <div className="card p-4 mb-6">
          <h3 className="font-semibold mb-2">Delivery Person</h3>
          <p>{order.deliveryPerson.name}</p>
          <p className="text-sm text-gray-500">{order.deliveryPerson.phone}</p>
        </div>
      )}

      <div className="card p-6 mb-6">
        <h3 className="font-semibold mb-4">Order Items</h3>
        {order.items.map((item, idx) => (
          <div key={idx} className="flex gap-4 py-3 border-b border-gray-100 last:border-0">
            <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
            <div className="flex-1">
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
            </div>
            <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
          </div>
        ))}
        <div className="mt-4 pt-4 border-t flex justify-between font-bold text-lg">
          <span>Total</span>
          <span className="text-primary-600">{formatPrice(order.totalAmount)}</span>
        </div>
      </div>

      <div className="card p-4">
        <h3 className="font-semibold mb-2">Shipping Address</h3>
        <p>{order.shippingAddress.name}</p>
        <p className="text-sm text-gray-500">
          {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.province} {order.shippingAddress.postalCode}
        </p>
        <p className="text-sm text-gray-500">{order.shippingAddress.phone}</p>
      </div>

      <Link to="/orders" className="btn-secondary mt-6 inline-block">Back to Orders</Link>
    </div>
  );
};

export default OrderTracking;
