import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axiosInstance from '../../api/axiosInstance';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const AdminEditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm();
  const selectedCategory = watch('category');

  useEffect(() => {
    Promise.all([
      axiosInstance.get('/categories/all'),
      axiosInstance.get(`/products/${id}`),
    ]).then(([catRes, prodRes]) => {
      setCategories(catRes.data.categories);
      const product = prodRes.data.product;
      setExistingImages(product.images);
      reset({
        name: product.name,
        description: product.description,
        price: product.price,
        discountPrice: product.discountPrice,
        category: product.category._id || product.category,
        subCategory: product.subCategory._id || product.subCategory,
        stock: product.stock,
        isFeatured: product.isFeatured,
        isActive: product.isActive,
      });
    }).finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (selectedCategory) {
      axiosInstance.get(`/categories/${selectedCategory}/subcategories`)
        .then((res) => setSubCategories(res.data.subCategories));
    }
  }, [selectedCategory]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, val]) => formData.append(key, val));
      formData.append('existingImages', JSON.stringify(existingImages));
      images.forEach((file) => formData.append('images', file));
      await axiosInstance.put(`/products/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Product updated!');
      navigate('/admin/products');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Edit Product</h1>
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
            <label className="text-sm font-medium">Price</label>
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
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Sub Category</label>
            <select {...register('subCategory', { required: true })} className="input-field mt-1">
              {subCategories.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Stock</label>
          <input type="number" {...register('stock', { required: true })} className="input-field mt-1" />
        </div>
        <div className="flex gap-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('isFeatured')} />
            <span className="text-sm">Featured</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('isActive')} />
            <span className="text-sm">Active</span>
          </label>
        </div>
        {existingImages.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {existingImages.map((img, idx) => (
              <div key={idx} className="relative">
                <img src={img} alt="" className="w-20 h-20 object-cover rounded" />
                <button type="button" onClick={() => setExistingImages(existingImages.filter((_, i) => i !== idx))} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs">×</button>
              </div>
            ))}
          </div>
        )}
        <div>
          <label className="text-sm font-medium">Add Images</label>
          <input type="file" multiple accept="image/*" onChange={(e) => setImages([...e.target.files])} className="input-field mt-1" />
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Changes'}</button>
          <button type="button" onClick={() => navigate('/admin/products')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default AdminEditProduct;
