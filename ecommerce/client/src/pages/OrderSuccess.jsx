import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { formatPrice, formatDate } from '../utils/helpers';
import Loader from '../components/common/Loader';

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(!!id);

  useEffect(() => {
    if (!id) return;
    axiosInstance.get(`/orders/${id}`)
      .then((res) => setOrder(res.data.order))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader fullScreen />;

  const isPendingPayment = order?.paymentMethod === 'payhere' && order?.paymentStatus === 'pending';

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <CheckCircle size={64} className={`mx-auto mb-4 ${isPendingPayment ? 'text-yellow-500' : 'text-green-500'}`} />
      <h1 className="text-3xl font-bold mb-2">
        {isPendingPayment ? 'Payment Processing' : 'Order Placed Successfully!'}
      </h1>
      <p className="text-gray-500 mb-8">
        {isPendingPayment
          ? 'Your payment is being confirmed. This may take a moment — check your order status shortly.'
          : "Thank you for your purchase. We'll send you a confirmation email shortly."}
      </p>

      {order && (
        <div className="card p-6 text-left mb-8">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Order ID</p>
              <p className="font-medium">#{order._id.slice(-8).toUpperCase()}</p>
            </div>
            <div>
              <p className="text-gray-500">Date</p>
              <p className="font-medium">{formatDate(order.createdAt)}</p>
            </div>
            <div>
              <p className="text-gray-500">Payment</p>
              <p className="font-medium capitalize">{order.paymentMethod}</p>
            </div>
            <div>
              <p className="text-gray-500">Total</p>
              <p className="font-bold text-primary-600">{formatPrice(order.totalAmount)}</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-4 justify-center">
        {id && <Link to={`/orders/${id}`} className="btn-primary">Track Order</Link>}
        <Link to="/products" className="btn-secondary">Continue Shopping</Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
