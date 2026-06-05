import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';

const FlashSaleBanner = () => {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const endTime = new Date();
    endTime.setHours(23, 59, 59, 999);

    const timer = setInterval(() => {
      const now = new Date();
      const diff = endTime - now;
      if (diff <= 0) {
        clearInterval(timer);
        return;
      }
      setTimeLeft({
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <section className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 md:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Zap size={32} className="text-yellow-300" />
            <div>
              <h2 className="text-2xl font-bold">Flash Sale!</h2>
              <p className="text-orange-100">Up to 50% off on selected items</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center">
              <div className="bg-white/20 rounded-lg px-3 py-2 text-2xl font-bold">{pad(timeLeft.hours)}</div>
              <span className="text-xs mt-1 block">Hours</span>
            </div>
            <span className="text-2xl font-bold">:</span>
            <div className="text-center">
              <div className="bg-white/20 rounded-lg px-3 py-2 text-2xl font-bold">{pad(timeLeft.minutes)}</div>
              <span className="text-xs mt-1 block">Mins</span>
            </div>
            <span className="text-2xl font-bold">:</span>
            <div className="text-center">
              <div className="bg-white/20 rounded-lg px-3 py-2 text-2xl font-bold">{pad(timeLeft.seconds)}</div>
              <span className="text-xs mt-1 block">Secs</span>
            </div>
          </div>
          <Link to="/products?sort=price-asc" className="bg-white text-orange-600 font-semibold px-6 py-3 rounded-lg hover:bg-orange-50 transition-colors whitespace-nowrap">
            Shop Flash Sale
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FlashSaleBanner;
