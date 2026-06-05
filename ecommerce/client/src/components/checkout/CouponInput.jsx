import { useState } from 'react';
import { Ticket } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { formatPrice } from '../../utils/helpers';
import toast from 'react-hot-toast';

const CouponInput = ({ subtotal, onApply, appliedCoupon, onRemove }) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApply = async () => {
    if (!code.trim()) return;
    setLoading(true);
    try {
      const { data } = await axiosInstance.post('/coupons/validate', { code, subtotal });
      onApply(data.coupon, data.discountAmount);
      toast.success('Coupon applied!');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (appliedCoupon) {
    return (
      <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200">
        <div className="flex items-center gap-2">
          <Ticket size={18} className="text-green-600" />
          <span className="text-sm font-medium text-green-700 dark:text-green-400">
            {appliedCoupon.code} applied
          </span>
        </div>
        <button onClick={onRemove} className="text-sm text-red-500 hover:text-red-600">
          Remove
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="Enter coupon code"
        className="input-field flex-1"
      />
      <button onClick={handleApply} disabled={loading} className="btn-primary whitespace-nowrap">
        {loading ? 'Applying...' : 'Apply'}
      </button>
    </div>
  );
};

export default CouponInput;
