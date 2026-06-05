import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
      <h1 className="text-6xl font-bold text-primary-500">404</h1>
      <p className="text-xl text-gray-500 mt-2">Page not found</p>
      <Link to="/" className="btn-primary mt-6">Go Home</Link>
    </div>
  );
};

export default NotFound;
