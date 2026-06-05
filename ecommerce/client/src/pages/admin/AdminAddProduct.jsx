import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axiosInstance from '../../api/axiosInstance';
import toast from 'react-hot-toast';

const AdminAddProduct = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const selectedCategory = watch('category');

  useEffect(() => {
    axiosInstance.get('/categories/all').then((res) => setCategories(res.data.categories));
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      axiosInstance.get(`/categories/${selectedCategory}/subcategories`)
        .then((res) => setSubCategories(res.data.subCategories));
    }
  }, [selectedCategory]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, val]) => formData.append(key, val));
      images.forEach((file) => formData.append('images', file));
      await axiosInstance.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Product created!');
      navigate('/admin/products');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Add Product</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 max-w-2xl space-y-4">
        <div>
          <label className="text-sm font-medium">Name</label>
          <input {...register('name', { required: true })} className="input-field mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Description</label>
          <textarea {...register('description', { required: true })} className="input-field mt-1" rows={4} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Price (LKR)</label>
            <input type="number" {...register('price', { required: true })} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Discount Price</label>
            <input type="number" {...register('discountPrice')} className="input-field mt-1" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Category</label>
            <select {...register('category', { required: true })} className="input-field mt-1">
              <option value="">Select</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Sub Category</label>
            <select {...register('subCategory', { required: true })} className="input-field mt-1">
              <option value="">Select</option>
              {subCategories.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Stock</label>
          <input type="number" {...register('stock', { required: true })} className="input-field mt-1" />
        </div>
        <div>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('isFeatured')} />
            <span className="text-sm font-medium">Featured Product</span>
          </label>
        </div>
        <div>
          <label className="text-sm font-medium">Images</label>
          <input type="file" multiple accept="image/*" onChange={(e) => setImages([...e.target.files])} className="input-field mt-1" />
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Creating...' : 'Create Product'}</button>
          <button type="button" onClick={() => navigate('/admin/products')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default AdminAddProduct;
