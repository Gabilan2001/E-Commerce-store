export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 0,
  }).format(price);
};

export const getDiscountPercent = (price, discountPrice) => {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
};

export const getEffectivePrice = (product) => {
  return product.discountPrice > 0 ? product.discountPrice : product.price;
};

export const ORDER_STATUS_STEPS = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
];

export const getStatusIndex = (status) => {
  return ORDER_STATUS_STEPS.indexOf(status);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const truncate = (str, length = 50) => {
  if (!str) return '';
  return str.length > length ? str.substring(0, length) + '...' : str;
};
