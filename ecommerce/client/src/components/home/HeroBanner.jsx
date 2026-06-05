import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const HeroBanner = () => {
  return (
    <section className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold leading-tight">
            Discover Amazing Products at Unbeatable Prices
          </h1>
          <p className="mt-4 text-lg text-primary-100">
            Shop the latest trends in electronics, fashion, home & living, and more. Free delivery on orders over LKR 10,000.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/products" className="inline-flex items-center gap-2 bg-white text-primary-600 font-semibold px-6 py-3 rounded-lg hover:bg-primary-50 transition-colors">
              Shop Now <ArrowRight size={18} />
            </Link>
            <Link to="/products?featured=true" className="inline-flex items-center gap-2 border-2 border-white text-white font-semibold px-6 py-3 rounded-lg hover:bg-white/10 transition-colors">
              Featured Products
            </Link>
          </div>
        </div>
      </div>
      <div className="absolute right-0 top-0 w-1/3 h-full bg-white/5 skew-x-12 hidden lg:block" />
    </section>
  );
};

export default HeroBanner;
