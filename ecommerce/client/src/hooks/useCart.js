import { useSelector, useDispatch } from 'react-redux';
import {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  selectCartItems,
  selectCartCount,
  selectCartTotal,
} from '../features/cart/cartSlice';
import toast from 'react-hot-toast';

export const useCart = () => {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const total = useSelector(selectCartTotal);

  const addItem = (product, quantity = 1, size = '', color = '') => {
    dispatch(addToCart({ product, quantity, size, color }));
    toast.success('Added to cart');
  };

  const removeItem = (productId, size = '', color = '') => {
    dispatch(removeFromCart({ productId, size, color }));
    toast.success('Removed from cart');
  };

  const updateItemQuantity = (productId, quantity, size = '', color = '') => {
    dispatch(updateQuantity({ productId, quantity, size, color }));
  };

  const emptyCart = () => dispatch(clearCart());

  return { items, count, total, addItem, removeItem, updateItemQuantity, emptyCart };
};
