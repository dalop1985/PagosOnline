/* src/components/LoadingSpinner.jsx */
import { Loader } from 'lucide-react';

export default function LoadingSpinner({
  size = 'md',
  color = 'blue',
  text = 'Cargando...',
  className = ''
}) {
  const sizeClasses = {
    'sm': 'w-4 h-4',
    'md': 'w-6 h-6',
    'lg': 'w-8 h-8',
    'xl': 'w-10 h-10'
  };

  const colorClasses = {
    'blue': 'text-blue-500',
    'white': 'text-white',
    'gray': 'text-gray-400',
    'green': 'text-green-500',
    'red': 'text-red-500'
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className={`animate-spin ${sizeClasses[size]} ${colorClasses[color]}`}>
        <Loader className="w-full h-full" />
      </div>
      {text && (
        <p className={`mt-2 text-sm ${color === 'white' ? 'text-white' : 'text-blue-200'}`}>
          {text}
        </p>
      )}
    </div>
  );
}