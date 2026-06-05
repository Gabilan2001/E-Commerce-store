import { formatPrice } from '../../utils/helpers';

const OrderSummary = ({ subtotal, deliveryCharge = 250, discountAmount = 0, items = [] }) => {
  const total = subtotal + deliveryCharge - discountAmount;

  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
      {items.length > 0 && (
        <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
          {items.map((item, idx) => {
            const price = item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price;
            return (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300 truncate mr-2">
                  {item.product.name} x{item.quantity}
                </span>
                <span className="font-medium whitespace-nowrap">{formatPrice(price * item.quantity)}</span>
              </div>
            );
          })}
        </div>
      )}
      <div className="border-t border-gray-100 dark:border-gray-700 pt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Delivery</span>
          <span>{formatPrice(deliveryCharge)}</span>
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span>Discount</span>
            <span>-{formatPrice(discountAmount)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-100 dark:border-gray-700">
          <span>Total</span>
          <span className="text-primary-600">{formatPrice(total)}</span>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
