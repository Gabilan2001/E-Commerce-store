import { Link } from 'react-router-dom';
import ProductCard from '../common/ProductCard';
import Loader from '../common/Loader';

const FeaturedProducts = ({ products, loading, title = 'Featured Products' }) => {
  return (
    <section className="py-12 bg-gray-50 dark:bg-gray-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">{title}</h2>
          <Link to="/products" className="text-primary-500 hover:text-primary-600 text-sm font-medium">
            View All →
          </Link>
        </div>
        {loading ? (
          <Loader />
        ) : products.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No products found</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedProducts;
