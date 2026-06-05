import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const AdminDeliveryPersons = () => {
  const [deliveryPersons, setDeliveryPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const fetchData = () => {
    axiosInstance.get('/users/delivery-persons')
      .then((res) => setDeliveryPersons(res.data.deliveryPersons))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const onSubmit = async (data) => {
    try {
      await axiosInstance.post('/users/delivery-persons', data);
      toast.success('Delivery person created');
      reset();
      setShowForm(false);
      fetchData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const toggleAvailability = async (id) => {
    try {
      await axiosInstance.put(`/users/delivery-persons/${id}/toggle`);
      fetchData();
      toast.success('Status updated');
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Delivery Persons</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2"><Plus size={18} /> Add</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 mb-6 max-w-lg space-y-4">
          <div>
            <label className="text-sm font-medium">Name</label>
            <input {...register('name', { required: true })} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input type="email" {...register('email', { required: true })} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <input type="password" {...register('password', { required: true })} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Phone</label>
            <input {...register('phone')} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Vehicle Type</label>
            <select {...register('vehicleType')} className="input-field mt-1">
              <option value="bike">Bike</option>
              <option value="car">Car</option>
              <option value="van">Van</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">Create</button>
        </form>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="text-left p-4">Name</th>
              <th className="text-left p-4">Email</th>
              <th className="text-left p-4">Phone</th>
              <th className="text-left p-4">Deliveries</th>
              <th className="text-left p-4">Status</th>
              <th className="text-right p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {deliveryPersons.map((dp) => (
              <tr key={dp._id} className="border-t border-gray-100 dark:border-gray-700">
                <td className="p-4 font-medium">{dp.user?.name}</td>
                <td className="p-4">{dp.user?.email}</td>
                <td className="p-4">{dp.user?.phone || '-'}</td>
                <td className="p-4">{dp.totalDeliveries}</td>
                <td className="p-4">
                  <span className={`text-xs px-2 py-1 rounded-full ${dp.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {dp.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button onClick={() => toggleAvailability(dp._id)} className="btn-outline text-xs">
                    Toggle
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDeliveryPersons;
