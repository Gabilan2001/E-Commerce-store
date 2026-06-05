import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { formatPrice, getEffectivePrice } from '../utils/helpers';
import OrderSummary from '../components/checkout/OrderSummary';

const Cart = () => {
  const { items, updateItemQuantity, removeItem, total } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-6">Add some products to get started</p>
        <Link to="/products" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold mb-6">Shopping Cart ({items.length} items)</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, idx) => {
            const price = getEffectivePrice(item.product);
            return (
              <div key={idx} className="card p-4 flex gap-4">
                <img
                  src={item.product.images?.[0] || '/placeholder.png'}
                  alt={item.product.name}
                  className="w-24 h-24 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <Link to={`/products/${item.product._id}`} className="font-medium hover:text-primary-500">
                    {item.product.name}
                  </Link>
                  {(item.size || item.color) && (
                    <p className="text-sm text-gray-500 mt-1">
                      {item.size && `Size: ${item.size}`}
                      {item.size && item.color && ' | '}
                      {item.color && `Color: ${item.color}`}
                    </p>
                  )}
                  <p className="text-primary-600 font-bold mt-1">{formatPrice(price)}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center border border-gray-200 rounded-lg">
                      <button onClick={() => updateItemQuantity(item.product._id, item.quantity - 1, item.size, item.color)} className="p-1.5 hover:bg-gray-50"><Minus size={14} /></button>
                      <span className="px-3 text-sm">{item.quantity}</span>
                      <button onClick={() => updateItemQuantity(item.product._id, item.quantity + 1, item.size, item.color)} className="p-1.5 hover:bg-gray-50"><Plus size={14} /></button>
                    </div>
                    <button onClick={() => removeItem(item.product._id, item.size, item.color)} className="text-red-500 hover:text-red-600 p-1">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="text-right font-bold">
                  {formatPrice(price * item.quantity)}
                </div>
              </div>
            );
          })}
        </div>
        <div>
          <OrderSummary subtotal={total} items={items} />
          <Link to="/checkout" className="btn-primary w-full mt-4 block text-center">
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;
