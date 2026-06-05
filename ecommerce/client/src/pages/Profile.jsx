import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';
import { updateUser } from '../features/auth/authSlice';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const profileForm = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      province: user?.address?.province || '',
      postalCode: user?.address?.postalCode || '',
    },
  });

  const passwordForm = useForm();

  const onUpdateProfile = async (data) => {
    setLoading(true);
    try {
      const { data: res } = await axiosInstance.put('/users/profile', {
        name: data.name,
        phone: data.phone,
        address: { street: data.street, city: data.city, province: data.province, postalCode: data.postalCode },
      });
      dispatch(updateUser(res.user));
      toast.success('Profile updated!');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const onChangePassword = async (data) => {
    setLoading(true);
    try {
      await axiosInstance.put('/users/change-password', data);
      toast.success('Password changed!');
      passwordForm.reset();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>
      <div className="flex gap-4 mb-6">
        <button onClick={() => setActiveTab('profile')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'profile' ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>
          Profile
        </button>
        <button onClick={() => setActiveTab('password')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'password' ? 'bg-primary-500 text-white' : 'bg-gray-100'}`}>
          Change Password
        </button>
      </div>

      {activeTab === 'profile' ? (
        <form onSubmit={profileForm.handleSubmit(onUpdateProfile)} className="card p-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Email</label>
            <input value={user?.email} disabled className="input-field mt-1 bg-gray-50" />
          </div>
          <div>
            <label className="text-sm font-medium">Name</label>
            <input {...profileForm.register('name', { required: true })} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Phone</label>
            <input {...profileForm.register('phone')} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Street</label>
            <input {...profileForm.register('street')} className="input-field mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">City</label>
              <input {...profileForm.register('city')} className="input-field mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Province</label>
              <input {...profileForm.register('province')} className="input-field mt-1" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Postal Code</label>
            <input {...profileForm.register('postalCode')} className="input-field mt-1" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary">Save Changes</button>
        </form>
      ) : (
        <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="card p-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Current Password</label>
            <input type="password" {...passwordForm.register('currentPassword', { required: true })} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">New Password</label>
            <input type="password" {...passwordForm.register('newPassword', { required: true, minLength: 6 })} className="input-field mt-1" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary">Change Password</button>
        </form>
      )}
    </div>
  );
};

export default Profile;
