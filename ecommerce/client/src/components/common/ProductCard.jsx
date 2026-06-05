import { Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleWishlist, selectIsInWishlist } from '../../features/wishlist/wishlistSlice';
import { useCart } from '../../hooks/useCart';
import { formatPrice, getDiscountPercent, getEffectivePrice } from '../../utils/helpers';
import StarRating from './StarRating';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { addItem } = useCart();
  const isWishlisted = useSelector(selectIsInWishlist(product._id));
  const effectivePrice = getEffectivePrice(product);
  const discount = getDiscountPercent(product.price, product.discountPrice);

  return (
    <div className="card group overflow-hidden hover:shadow-md transition-shadow">
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <Link to={`/products/${product._id}`}>
          <img
            src={product.images?.[0] || '/placeholder.png'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
            -{discount}%
          </span>
        )}
        <button
          onClick={() => dispatch(toggleWishlist(product))}
          className="absolute top-2 right-2 p-2 bg-white rounded-full shadow hover:bg-gray-50"
        >
          <Heart size={18} className={isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'} />
        </button>
      </div>
      <div className="p-4">
        <Link to={`/products/${product._id}`}>
          <h3 className="font-medium text-gray-900 dark:text-gray-100 line-clamp-2 hover:text-primary-500">
            {product.name}
          </h3>
        </Link>
        <div className="mt-1">
          <StarRating rating={product.ratings} size={14} />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-lg font-bold text-primary-600">{formatPrice(effectivePrice)}</span>
          {discount > 0 && (
            <span className="text-sm text-gray-400 line-through">{formatPrice(product.price)}</span>
          )}
        </div>
        <button
          onClick={() => addItem(product)}
          className="mt-3 w-full btn-primary flex items-center justify-center gap-2 text-sm"
        >
          <ShoppingCart size={16} />
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
