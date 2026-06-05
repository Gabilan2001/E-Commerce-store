import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import { formatPrice, formatDate } from '../../utils/helpers';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const AdminOrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axiosInstance.get(`/orders/${id}`),
      axiosInstance.get('/users/delivery-persons'),
    ]).then(([orderRes, delRes]) => {
      setOrder(orderRes.data.order);
      setDeliveryPersons(delRes.data.deliveryPersons);
    }).finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async (status) => {
    try {
      const { data } = await axiosInstance.put(`/orders/${id}/status`, { orderStatus: status });
      setOrder(data.order);
      toast.success('Status updated');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const assignDelivery = async (deliveryPersonId) => {
    try {
      const { data } = await axiosInstance.put(`/orders/${id}/assign-delivery`, { deliveryPersonId });
      setOrder(data.order);
      toast.success('Delivery person assigned');
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading) return <Loader fullScreen />;
  if (!order) return <div>Order not found</div>;

  return (
    <div>
      <Link to="/admin/orders" className="text-primary-500 text-sm mb-4 inline-block">← Back to Orders</Link>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Order #{order._id.slice(-8)}</h1>
        <Badge status={order.orderStatus} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Items</h3>
            {order.items.map((item, idx) => (
              <div key={idx} className="flex gap-4 py-3 border-b border-gray-100 last:border-0">
                <img src={item.image} alt="" className="w-16 h-16 rounded object-cover" />
                <div className="flex-1">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                </div>
                <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
            <div className="mt-4 pt-4 border-t space-y-1 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
              <div className="flex justify-between"><span>Delivery</span><span>{formatPrice(order.deliveryCharge)}</span></div>
              {order.discountAmount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPrice(order.discountAmount)}</span></div>}
              <div className="flex justify-between font-bold text-lg pt-2"><span>Total</span><span>{formatPrice(order.totalAmount)}</span></div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-2">Shipping Address</h3>
            <p>{order.shippingAddress.name}</p>
            <p className="text-sm text-gray-500">{order.shippingAddress.street}, {order.shippingAddress.city}</p>
            <p className="text-sm text-gray-500">{order.shippingAddress.phone}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Update Status</h3>
            <select
              value={order.orderStatus}
              onChange={(e) => updateStatus(e.target.value)}
              className="input-field"
            >
              {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-4">Assign Delivery</h3>
            <select
              value={order.deliveryPerson?._id || ''}
              onChange={(e) => e.target.value && assignDelivery(e.target.value)}
              className="input-field"
            >
              <option value="">Select delivery person</option>
              {deliveryPersons.map((dp) => (
                <option key={dp.user._id} value={dp.user._id}>{dp.user.name}</option>
              ))}
            </select>
          </div>

          <div className="card p-6 text-sm space-y-2">
            <div className="flex justify-between"><span className="text-gray-500">Date</span><span>{formatDate(order.createdAt)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Payment</span><span className="capitalize">{order.paymentMethod}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Payment Status</span><Badge status={order.paymentStatus} /></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetail;
