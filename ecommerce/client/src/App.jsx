import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Outlet, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { Menu } from 'lucide-react';
import { fetchMe } from './features/auth/authSlice';
import { setSidebarOpen } from './features/ui/uiSlice';
import { useAuth } from './hooks/useAuth';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Sidebar from './components/layout/Sidebar';
import PrivateRoute from './routes/PrivateRoute';
import AdminRoute from './routes/AdminRoute';
import DeliveryRoute from './routes/DeliveryRoute';

import Home from './pages/Home';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import OrderTracking from './pages/OrderTracking';
import MyOrders from './pages/MyOrders';
import Profile from './pages/Profile';
import Wishlist from './pages/Wishlist';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import NotFound from './pages/NotFound';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminAddProduct from './pages/admin/AdminAddProduct';
import AdminEditProduct from './pages/admin/AdminEditProduct';
import AdminCategories from './pages/admin/AdminCategories';
import AdminOrders from './pages/admin/AdminOrders';
import AdminOrderDetail from './pages/admin/AdminOrderDetail';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminDeliveryPersons from './pages/admin/AdminDeliveryPersons';
import AdminAnalytics from './pages/admin/AdminAnalytics';

import DeliveryDashboard from './pages/delivery/DeliveryDashboard';
import DeliveryOrders from './pages/delivery/DeliveryOrders';
import DeliveryProfile from './pages/delivery/DeliveryProfile';

const MainLayout = () => (
  <div className="min-h-screen flex flex-col">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

const AdminLayout = () => {
  const dispatch = useDispatch();
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center gap-4 p-4 border-b border-gray-200 dark:border-gray-700">
          <button onClick={() => dispatch(setSidebarOpen(true))} className="p-2">
            <Menu size={24} />
          </button>
          <span className="font-bold text-primary-500">Admin Panel</span>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const DeliveryLayout = () => {
  const { handleLogout } = useAuth();
  return (
    <div className="min-h-screen">
      <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span className="text-xl font-bold text-primary-500">Delivery Panel</span>
          <div className="flex items-center gap-4 text-sm">
            <Link to="/delivery" className="hover:text-primary-500">Dashboard</Link>
            <Link to="/delivery/orders" className="hover:text-primary-500">Orders</Link>
            <Link to="/delivery/profile" className="hover:text-primary-500">Profile</Link>
            <button onClick={handleLogout} className="text-red-500 hover:text-red-600">Logout</button>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
};

const AppInitializer = ({ children }) => {
  const dispatch = useDispatch();
  const darkMode = useSelector((state) => state.ui.darkMode);

  useEffect(() => {
    dispatch(fetchMe());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    }
  }, [dispatch, darkMode]);

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AppInitializer>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="products" element={<ProductList />} />
            <Route path="products/:id" element={<ProductDetail />} />
            <Route path="cart" element={<Cart />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
            <Route path="order-success" element={<PrivateRoute><OrderSuccess /></PrivateRoute>} />
            <Route path="order-success/:id" element={<PrivateRoute><OrderSuccess /></PrivateRoute>} />
            <Route path="orders" element={<PrivateRoute><MyOrders /></PrivateRoute>} />
            <Route path="orders/:id" element={<PrivateRoute><OrderTracking /></PrivateRoute>} />
            <Route path="profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/add" element={<AdminAddProduct />} />
            <Route path="products/edit/:id" element={<AdminEditProduct />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:id" element={<AdminOrderDetail />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="delivery" element={<AdminDeliveryPersons />} />
            <Route path="analytics" element={<AdminAnalytics />} />
          </Route>

          <Route path="delivery" element={<DeliveryRoute><DeliveryLayout /></DeliveryRoute>}>
            <Route index element={<DeliveryDashboard />} />
            <Route path="orders" element={<DeliveryOrders />} />
            <Route path="profile" element={<DeliveryProfile />} />
          </Route>
        </Routes>
      </AppInitializer>
    </BrowserRouter>
  );
}

export default App;
