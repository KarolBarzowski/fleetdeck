import { Loader } from 'lucide-react';

const AppLoader = () => {
  return (
    <div className="flex items-center justify-center h-screen">
      <Loader className="animate-spin text-primary w-12 h-12" />
    </div>
  );
};

export default AppLoader;
