import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../hooks/useAuth';
import { updateUser } from '../../features/auth/authSlice';
import toast from 'react-hot-toast';

const DeliveryProfile = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm({
    defaultValues: { name: user?.name || '', phone: user?.phone || '' },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const { data: res } = await axiosInstance.put('/users/profile', data);
      dispatch(updateUser(res.user));
      toast.success('Profile updated!');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
        <div>
          <label className="text-sm font-medium">Email</label>
          <input value={user?.email} disabled className="input-field mt-1 bg-gray-50" />
        </div>
        <div>
          <label className="text-sm font-medium">Name</label>
          <input {...register('name', { required: true })} className="input-field mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Phone</label>
          <input {...register('phone')} className="input-field mt-1" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary">Save Changes</button>
      </form>
    </div>
  );
};

export default DeliveryProfile;
