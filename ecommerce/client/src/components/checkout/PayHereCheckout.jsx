import { useEffect, useRef } from 'react';
import Loader from '../common/Loader';

const PayHereCheckout = ({ checkoutUrl, payment, onRedirect }) => {
  const formRef = useRef(null);

  useEffect(() => {
    if (formRef.current) {
      onRedirect?.();
      formRef.current.submit();
    }
  }, []);

  return (
    <div className="text-center py-12">
      <Loader size={40} />
      <p className="mt-4 text-gray-600 dark:text-gray-300">Redirecting to PayHere...</p>
      <p className="text-sm text-gray-400 mt-2">Please wait while we redirect you to the secure payment page.</p>
      <form ref={formRef} method="POST" action={checkoutUrl} className="hidden">
        {Object.entries(payment).map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
      </form>
    </div>
  );
};

export default PayHereCheckout;
