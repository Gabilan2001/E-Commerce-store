import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Heart, ShoppingCart, Minus, Plus, ZoomIn } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import axiosInstance from '../api/axiosInstance';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { toggleWishlist, selectIsInWishlist } from '../features/wishlist/wishlistSlice';
import { formatPrice, getDiscountPercent, getEffectivePrice } from '../utils/helpers';
import StarRating from '../components/common/StarRating';
import ProductCard from '../components/common/ProductCard';
import Loader from '../components/common/Loader';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const { user } = useAuth();
  const dispatch = useDispatch();
  const isWishlisted = useSelector(selectIsInWishlist(id));
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const [prodRes, revRes] = await Promise.all([
          axiosInstance.get(`/products/${id}`),
          axiosInstance.get(`/reviews/product/${id}`),
        ]);
        setProduct(prodRes.data.product);
        setRelated(prodRes.data.relatedProducts);
        setReviews(revRes.data.reviews);
        if (prodRes.data.product.variants?.length) {
          setSelectedSize(prodRes.data.product.variants[0].size);
          setSelectedColor(prodRes.data.product.variants[0].color);
        }
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const onSubmitReview = async (data) => {
    if (!user) { toast.error('Please login to review'); return; }
    try {
      await axiosInstance.post('/reviews', { product: id, ...data });
      toast.success('Review submitted!');
      const { data: revData } = await axiosInstance.get(`/reviews/product/${id}`);
      setReviews(revData.reviews);
      reset();
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading) return <Loader fullScreen />;
  if (!product) return <div className="text-center py-16">Product not found</div>;

  const effectivePrice = getEffectivePrice(product);
  const discount = getDiscountPercent(product.price, product.discountPrice);
  const sizes = [...new Set(product.variants?.map((v) => v.size).filter(Boolean))];
  const colors = [...new Set(product.variants?.map((v) => v.color).filter(Boolean))];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden group">
            <img
              src={product.images[selectedImage] || '/placeholder.png'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 right-4 p-2 bg-white/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
              <ZoomIn size={20} />
            </div>
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 mt-4 overflow-x-auto">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 ${selectedImage === idx ? 'border-primary-500' : 'border-transparent'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-bold">{product.name}</h1>
          <div className="mt-2 flex items-center gap-3">
            <StarRating rating={product.ratings} showValue />
            <span className="text-sm text-gray-500">({product.numReviews} reviews)</span>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-3xl font-bold text-primary-600">{formatPrice(effectivePrice)}</span>
            {discount > 0 && (
              <>
                <span className="text-xl text-gray-400 line-through">{formatPrice(product.price)}</span>
                <span className="bg-red-500 text-white text-sm font-bold px-2 py-1 rounded">-{discount}%</span>
              </>
            )}
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">{product.description}</p>
          <p className={`mt-2 text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          {sizes.length > 0 && (
            <div className="mt-4">
              <label className="text-sm font-medium">Size</label>
              <div className="flex gap-2 mt-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-lg border text-sm ${selectedSize === size ? 'border-primary-500 bg-primary-50 text-primary-600' : 'border-gray-200'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {colors.length > 0 && (
            <div className="mt-4">
              <label className="text-sm font-medium">Color</label>
              <div className="flex gap-2 mt-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-lg border text-sm ${selectedColor === color ? 'border-primary-500 bg-primary-50 text-primary-600' : 'border-gray-200'}`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 flex items-center gap-4">
            <div className="flex items-center border border-gray-200 rounded-lg">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 hover:bg-gray-50"><Minus size={18} /></button>
              <span className="px-4 font-medium">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="p-2 hover:bg-gray-50"><Plus size={18} /></button>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={() => addItem(product, quantity, selectedSize, selectedColor)}
              disabled={product.stock === 0}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              <ShoppingCart size={18} /> Add to Cart
            </button>
            <button
              onClick={() => dispatch(toggleWishlist(product))}
              className="btn-outline p-3"
            >
              <Heart size={18} className={isWishlisted ? 'fill-red-500 text-red-500' : ''} />
            </button>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-bold mb-6">Customer Reviews</h2>
        {user && (
          <form onSubmit={handleSubmit(onSubmitReview)} className="card p-4 mb-6 space-y-3">
            <div>
              <label className="text-sm font-medium">Rating</label>
              <select {...register('rating', { required: true, valueAsNumber: true })} className="input-field mt-1">
                <option value="">Select rating</option>
                {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Comment</label>
              <textarea {...register('comment', { required: 'Comment is required' })} className="input-field mt-1" rows={3} />
              {errors.comment && <p className="text-red-500 text-sm">{errors.comment.message}</p>}
            </div>
            <button type="submit" className="btn-primary">Submit Review</button>
          </form>
        )}
        {reviews.length === 0 ? (
          <p className="text-gray-500">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review._id} className="card p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center font-medium text-primary-600">
                    {review.user?.name?.[0]}
                  </div>
                  <div>
                    <p className="font-medium">{review.user?.name}</p>
                    <StarRating rating={review.rating} size={14} />
                  </div>
                </div>
                <p className="mt-2 text-gray-600 dark:text-gray-300">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold mb-6">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
