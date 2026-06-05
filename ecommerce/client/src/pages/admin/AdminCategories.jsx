import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import Loader from '../../components/common/Loader';
import ConfirmModal from '../../components/common/ConfirmModal';
import toast from 'react-hot-toast';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCatForm, setShowCatForm] = useState(false);
  const [showSubForm, setShowSubForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedCat, setSelectedCat] = useState('');
  const catForm = useForm();
  const subForm = useForm();

  const fetchData = async () => {
    const { data } = await axiosInstance.get('/categories/all');
    setCategories(data.categories);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    if (selectedCat) {
      axiosInstance.get(`/categories/${selectedCat}/subcategories`)
        .then((res) => setSubCategories(res.data.subCategories));
    }
  }, [selectedCat]);

  const onCreateCategory = async (data) => {
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      if (data.image?.[0]) formData.append('image', data.image[0]);
      await axiosInstance.post('/categories', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Category created');
      setShowCatForm(false);
      catForm.reset();
      fetchData();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const onCreateSubCategory = async (data) => {
    try {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('category', selectedCat);
      if (data.image?.[0]) formData.append('image', data.image[0]);
      await axiosInstance.post('/categories/subcategory', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Sub-category created');
      setShowSubForm(false);
      subForm.reset();
      const { data: res } = await axiosInstance.get(`/categories/${selectedCat}/subcategories`);
      setSubCategories(res.subCategories);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDelete = async () => {
    try {
      if (deleteTarget.type === 'category') {
        await axiosInstance.delete(`/categories/${deleteTarget.id}`);
        fetchData();
      } else {
        await axiosInstance.delete(`/categories/subcategory/${deleteTarget.id}`);
        const { data } = await axiosInstance.get(`/categories/${selectedCat}/subcategories`);
        setSubCategories(data.subCategories);
      }
      toast.success('Deleted');
      setDeleteTarget(null);
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Categories</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Categories</h2>
            <button onClick={() => setShowCatForm(!showCatForm)} className="btn-primary text-sm flex items-center gap-1"><Plus size={16} /> Add</button>
          </div>
          {showCatForm && (
            <form onSubmit={catForm.handleSubmit(onCreateCategory)} className="card p-4 mb-4 space-y-3">
              <input {...catForm.register('name', { required: true })} placeholder="Category name" className="input-field" />
              <input type="file" {...catForm.register('image')} accept="image/*" className="input-field" />
              <button type="submit" className="btn-primary text-sm">Create</button>
            </form>
          )}
          <div className="space-y-2">
            {categories.map((cat) => (
              <div
                key={cat._id}
                onClick={() => setSelectedCat(cat._id)}
                className={`card p-4 flex items-center justify-between cursor-pointer ${selectedCat === cat._id ? 'ring-2 ring-primary-500' : ''}`}
              >
                <div className="flex items-center gap-3">
                  {cat.image && <img src={cat.image} alt="" className="w-10 h-10 rounded object-cover" />}
                  <span className="font-medium">{cat.name}</span>
                </div>
                <button onClick={(e) => { e.stopPropagation(); setDeleteTarget({ type: 'category', id: cat._id }); }} className="text-red-500 p-1"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Sub-Categories</h2>
            {selectedCat && (
              <button onClick={() => setShowSubForm(!showSubForm)} className="btn-primary text-sm flex items-center gap-1"><Plus size={16} /> Add</button>
            )}
          </div>
          {!selectedCat ? (
            <p className="text-gray-500">Select a category to manage sub-categories</p>
          ) : (
            <>
              {showSubForm && (
                <form onSubmit={subForm.handleSubmit(onCreateSubCategory)} className="card p-4 mb-4 space-y-3">
                  <input {...subForm.register('name', { required: true })} placeholder="Sub-category name" className="input-field" />
                  <input type="file" {...subForm.register('image')} accept="image/*" className="input-field" />
                  <button type="submit" className="btn-primary text-sm">Create</button>
                </form>
              )}
              <div className="space-y-2">
                {subCategories.map((sub) => (
                  <div key={sub._id} className="card p-4 flex items-center justify-between">
                    <span className="font-medium">{sub.name}</span>
                    <button onClick={() => setDeleteTarget({ type: 'subcategory', id: sub._id })} className="text-red-500 p-1"><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <ConfirmModal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete" message="Are you sure?" confirmText="Delete" danger />
    </div>
  );
};

export default AdminCategories;
