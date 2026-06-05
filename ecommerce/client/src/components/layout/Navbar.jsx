import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  ShoppingCart, Heart, User, Menu, X, Search, Moon, Sun, LogOut,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { selectCartCount } from '../../features/cart/cartSlice';
import { selectWishlistItems } from '../../features/wishlist/wishlistSlice';
import { toggleDarkMode, setSearchQuery } from '../../features/ui/uiSlice';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { user, handleLogout } = useAuth();
  const cartCount = useSelector(selectCartCount);
  const wishlistCount = useSelector(selectWishlistItems).length;
  const darkMode = useSelector((state) => state.ui.darkMode);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setSearchQuery(search));
    navigate(`/products?search=${search}`);
    setMobileOpen(false);
  };

  return (
    <nav className="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-2xl font-bold text-primary-500">E-Shop</Link>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="input-field pl-10"
              />
            </div>
          </form>

          <div className="hidden md:flex items-center gap-4">
            <button onClick={() => dispatch(toggleDarkMode())} className="p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-800">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <Link to="/wishlist" className="relative p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-800">
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <Link to="/cart" className="relative p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-800">
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-800">
                  <User size={20} />
                  <span className="text-sm">{user.name}</span>
                </button>
                <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  <Link to="/profile" className="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm">Profile</Link>
                  <Link to="/orders" className="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm">My Orders</Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm">Admin Panel</Link>
                  )}
                  {user.role === 'delivery' && (
                    <Link to="/delivery" className="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm">Delivery Panel</Link>
                  )}
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm text-red-500 flex items-center gap-2">
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm">Login</Link>
            )}
          </div>

          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2">
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-700 p-4 space-y-3">
          <form onSubmit={handleSearch}>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="input-field"
            />
          </form>
          <Link to="/cart" onClick={() => setMobileOpen(false)} className="block py-2">Cart ({cartCount})</Link>
          <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="block py-2">Wishlist ({wishlistCount})</Link>
          {user ? (
            <>
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="block py-2">Profile</Link>
              <Link to="/orders" onClick={() => setMobileOpen(false)} className="block py-2">My Orders</Link>
              <button onClick={handleLogout} className="block py-2 text-red-500">Logout</button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMobileOpen(false)} className="block py-2">Login</Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
