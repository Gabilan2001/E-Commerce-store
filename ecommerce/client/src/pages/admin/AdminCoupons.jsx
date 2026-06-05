import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { formatDate } from '../../utils/helpers';
import Loader from '../../components/common/Loader';
import ConfirmModal from '../../components/common/ConfirmModal';
import toast from 'react-hot-toast';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchCoupons = () => {
    axiosInstance.get('/coupons')
      .then((res) => setCoupons(res.data.coupons))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCoupons(); }, []);

  const onSubmit = async (data) => {
    try {
      await axiosInstance.post('/coupons', data);
      toast.success('Coupon created');
      reset();
      setShowForm(false);
      fetchCoupons();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDelete = async () => {
    try {
      await axiosInstance.delete(`/coupons/${deleteId}`);
      toast.success('Coupon deleted');
      setDeleteId(null);
      fetchCoupons();
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2"><Plus size={18} /> Add Coupon</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 mb-6 max-w-lg space-y-4">
          <div>
            <label className="text-sm font-medium">Code</label>
            <input {...register('code', { required: true })} className="input-field mt-1 uppercase" placeholder="SAVE10" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Type</label>
              <select {...register('discountType', { required: true })} className="input-field mt-1">
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Value</label>
              <input type="number" {...register('discountValue', { required: true })} className="input-field mt-1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Min Order (LKR)</label>
              <input type="number" {...register('minOrderAmount')} className="input-field mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Max Uses</label>
              <input type="number" {...register('maxUses')} className="input-field mt-1" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Expiry Date</label>
            <input type="date" {...register('expiryDate', { required: true })} className="input-field mt-1" />
          </div>
          <button type="submit" className="btn-primary">Create Coupon</button>
        </form>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="text-left p-4">Code</th>
              <th className="text-left p-4">Type</th>
              <th className="text-left p-4">Value</th>
              <th className="text-left p-4">Uses</th>
              <th className="text-left p-4">Expires</th>
              <th className="text-right p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon._id} className="border-t border-gray-100 dark:border-gray-700">
                <td className="p-4 font-mono font-medium">{coupon.code}</td>
                <td className="p-4 capitalize">{coupon.discountType}</td>
                <td className="p-4">{coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `LKR ${coupon.discountValue}`}</td>
                <td className="p-4">{coupon.usedCount}/{coupon.maxUses}</td>
                <td className="p-4">{formatDate(coupon.expiryDate)}</td>
                <td className="p-4 text-right">
                  <button onClick={() => setDeleteId(coupon._id)} className="text-red-500 p-2 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmModal isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Coupon" message="Are you sure?" confirmText="Delete" danger />
    </div>
  );
};

export default AdminCoupons;
