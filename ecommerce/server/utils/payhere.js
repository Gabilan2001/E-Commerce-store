import crypto from 'crypto';

const getHashedSecret = (merchantSecret) =>
  crypto.createHash('md5').update(merchantSecret).digest('hex').toUpperCase();

export const formatPayhereAmount = (amount) => Number(amount).toFixed(2);

export const generatePaymentHash = (merchantId, orderId, amount, currency, merchantSecret) => {
  const hashedSecret = getHashedSecret(merchantSecret);
  const amountFormatted = formatPayhereAmount(amount);
  const hashString = merchantId + orderId + amountFormatted + currency + hashedSecret;
  return crypto.createHash('md5').update(hashString).digest('hex').toUpperCase();
};

export const verifyNotifyHash = (merchantId, orderId, amount, currency, statusCode, md5sig, merchantSecret) => {
  const hashedSecret = getHashedSecret(merchantSecret);
  const hashString = merchantId + orderId + amount + currency + statusCode + hashedSecret;
  const localHash = crypto.createHash('md5').update(hashString).digest('hex').toUpperCase();
  return localHash === md5sig;
};

export const getPayhereCheckoutUrl = () => {
  const isSandbox = process.env.PAYHERE_SANDBOX === 'true';
  return isSandbox
    ? 'https://sandbox.payhere.lk/pay/checkout'
    : 'https://www.payhere.lk/pay/checkout';
};

export const buildPayherePaymentData = ({ order, user, shippingAddress }) => {
  const merchantId = process.env.PAYHERE_MERCHANT_ID;
  const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;

  const orderId = order._id.toString();
  const amount = formatPayhereAmount(order.totalAmount);
  const currency = 'LKR';

  const nameParts = shippingAddress.name.trim().split(' ');
  const firstName = nameParts[0] || 'Customer';
  const lastName = nameParts.slice(1).join(' ') || 'User';
  const items = order.items.map((i) => `${i.name} x${i.quantity}`).join(', ');

  const hash = generatePaymentHash(merchantId, orderId, amount, currency, merchantSecret);

  return {
    checkoutUrl: getPayhereCheckoutUrl(),
    payment: {
      merchant_id: merchantId,
      return_url: `${clientUrl}/order-success/${orderId}`,
      cancel_url: `${clientUrl}/checkout`,
      notify_url: `${serverUrl}/api/payhere/notify`,
      order_id: orderId,
      items: items || 'E-Shop Order',
      amount,
      currency,
      first_name: firstName,
      last_name: lastName,
      email: user.email,
      phone: shippingAddress.phone,
      address: shippingAddress.street,
      city: shippingAddress.city,
      country: 'Sri Lanka',
      hash,
    },
  };
};
