import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axiosInstance from '../api/axiosInstance';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import CouponInput from '../components/checkout/CouponInput';
import OrderSummary from '../components/checkout/OrderSummary';
import PaymentMethod from '../components/checkout/PaymentMethod';
import PayHereCheckout from '../components/checkout/PayHereCheckout';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { items, total, emptyCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [payhereData, setPayhereData] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      province: user?.address?.province || '',
      postalCode: user?.address?.postalCode || '',
    },
  });

  useEffect(() => {
    if (items.length === 0 && !payhereData) {
      navigate('/cart');
    }
  }, [items.length, payhereData, navigate]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const orderData = {
        items: items.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
        shippingAddress: data,
        paymentMethod,
        couponCode: appliedCoupon?.code,
      };

      const { data: res } = await axiosInstance.post('/orders', orderData);

      if (paymentMethod === 'payhere' && res.payhere) {
        setPayhereData(res.payhere);
        toast.success('Redirecting to PayHere...');
      } else {
        emptyCart();
        navigate(`/order-success/${res.order._id}`);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (payhereData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card p-6 max-w-lg mx-auto">
          <PayHereCheckout
            checkoutUrl={payhereData.checkoutUrl}
            payment={payhereData.payment}
            onRedirect={emptyCart}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-4">Shipping Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Full Name</label>
                  <input {...register('name', { required: 'Name is required' })} className="input-field mt-1" />
                  {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium">Phone</label>
                  <input {...register('phone', { required: 'Phone is required' })} className="input-field mt-1" />
                  {errors.phone && <p className="text-red-500 text-sm">{errors.phone.message}</p>}
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium">Street Address</label>
                  <input {...register('street', { required: 'Street is required' })} className="input-field mt-1" />
                  {errors.street && <p className="text-red-500 text-sm">{errors.street.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium">City</label>
                  <input {...register('city', { required: 'City is required' })} className="input-field mt-1" />
                  {errors.city && <p className="text-red-500 text-sm">{errors.city.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium">Province</label>
                  <input {...register('province', { required: 'Province is required' })} className="input-field mt-1" />
                  {errors.province && <p className="text-red-500 text-sm">{errors.province.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium">Postal Code</label>
                  <input {...register('postalCode', { required: 'Postal code is required' })} className="input-field mt-1" />
                  {errors.postalCode && <p className="text-red-500 text-sm">{errors.postalCode.message}</p>}
                </div>
              </div>
            </div>

            <div className="card p-6">
              <PaymentMethod selected={paymentMethod} onChange={setPaymentMethod} />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Placing Order...' : paymentMethod === 'payhere' ? 'Pay with PayHere' : 'Place Order'}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <OrderSummary subtotal={total} discountAmount={discountAmount} items={items} />
          <div className="card p-4">
            <h4 className="font-medium mb-3">Have a coupon?</h4>
            <CouponInput
              subtotal={total}
              appliedCoupon={appliedCoupon}
              onApply={(coupon, discount) => { setAppliedCoupon(coupon); setDiscountAmount(discount); }}
              onRemove={() => { setAppliedCoupon(null); setDiscountAmount(0); }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
