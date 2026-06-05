import { useEffect, useState } from 'react';
import axiosInstance from '../api/axiosInstance';
import HeroBanner from '../components/home/HeroBanner';
import CategorySection from '../components/home/CategorySection';
import FeaturedProducts from '../components/home/FeaturedProducts';
import FlashSaleBanner from '../components/home/FlashSaleBanner';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, featRes, newRes] = await Promise.all([
          axiosInstance.get('/categories'),
          axiosInstance.get('/products/featured'),
          axiosInstance.get('/products?sort=newest&limit=8'),
        ]);
        setCategories(catRes.data.categories);
        setFeatured(featRes.data.products);
        setNewArrivals(newRes.data.products);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div>
      <HeroBanner />
      <CategorySection categories={categories} loading={loading} />
      <FlashSaleBanner />
      <FeaturedProducts products={featured} loading={loading} title="Featured Products" />
      <FeaturedProducts products={newArrivals} loading={loading} title="New Arrivals" />
    </div>
  );
};

export default Home;
