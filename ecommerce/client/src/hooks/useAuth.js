import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login, register, logout, fetchMe } from '../features/auth/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);

  const handleLogin = async (credentials) => {
    const result = await dispatch(login(credentials));
    if (login.fulfilled.match(result)) {
      const role = result.payload.role;
      if (role === 'admin') navigate('/admin');
      else if (role === 'delivery') navigate('/delivery');
      else navigate('/');
      return true;
    }
    return false;
  };

  const handleRegister = async (userData) => {
    const result = await dispatch(register(userData));
    if (register.fulfilled.match(result)) {
      navigate('/');
      return true;
    }
    return false;
  };

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  const checkAuth = () => dispatch(fetchMe());

  return {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isDelivery: user?.role === 'delivery',
    handleLogin,
    handleRegister,
    handleLogout,
    checkAuth,
  };
};
