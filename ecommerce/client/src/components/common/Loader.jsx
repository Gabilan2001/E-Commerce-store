import { Loader2 } from 'lucide-react';

const Loader = ({ fullScreen = false, size = 32 }) => {
  if (fullScreen) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="animate-spin text-primary-500" size={size} />
      </div>
    );
  }
  return <Loader2 className="animate-spin text-primary-500" size={size} />;
};

export default Loader;
