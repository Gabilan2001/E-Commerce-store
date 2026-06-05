import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/common/Loader';

const DeliveryRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <Loader fullScreen />;

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'delivery') return <Navigate to="/" replace />;

  return children;
};

export default DeliveryRoute;
