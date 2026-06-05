import { CreditCard, Banknote } from 'lucide-react';

const PaymentMethod = ({ selected, onChange }) => {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold">Payment Method</h3>
      <label className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${selected === 'payhere' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
        <input
          type="radio"
          name="payment"
          value="payhere"
          checked={selected === 'payhere'}
          onChange={() => onChange('payhere')}
          className="text-primary-500"
        />
        <CreditCard size={20} />
        <div>
          <p className="font-medium">PayHere (Card / Local)</p>
          <p className="text-sm text-gray-500">Visa, Mastercard, eZ Cash & more via PayHere</p>
        </div>
      </label>
      <label className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${selected === 'cod' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
        <input
          type="radio"
          name="payment"
          value="cod"
          checked={selected === 'cod'}
          onChange={() => onChange('cod')}
          className="text-primary-500"
        />
        <Banknote size={20} />
        <div>
          <p className="font-medium">Cash on Delivery</p>
          <p className="text-sm text-gray-500">Pay when you receive your order</p>
        </div>
      </label>
    </div>
  );
};

export default PaymentMethod;
