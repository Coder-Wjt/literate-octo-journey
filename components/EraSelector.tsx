import React from 'react';
import { ERAS } from '../constants';
import { Era } from '../types';
import { Clock } from 'lucide-react';

interface EraSelectorProps {
  onSelect: (era: Era) => void;
  onCancel: () => void;
  imageSrc: string;
}

const EraSelector: React.FC<EraSelectorProps> = ({ onSelect, onCancel, imageSrc }) => {
  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-pink">
          Select Your Destination
        </h2>
        <button 
            onClick={onCancel}
            className="text-gray-400 hover:text-white underline"
        >
            Retake Photo
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {ERAS.map((era) => (
          <button
            key={era.id}
            onClick={() => onSelect(era)}
            className={`relative group overflow-hidden rounded-2xl bg-time-light border-2 ${era.color} hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] transition-all duration-300 transform hover:-translate-y-1 text-left`}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60 z-10" />
            
            <div className="p-6 relative z-20 h-full flex flex-col justify-end min-h-[160px]">
              <div className="text-4xl mb-2 filter drop-shadow-lg group-hover:scale-110 transition-transform duration-300">
                {era.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-1 shadow-black drop-shadow-md">{era.name}</h3>
              <p className="text-sm text-gray-300 line-clamp-2">{era.description}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-12 text-center text-gray-400">
        <Clock className="w-5 h-5 inline mr-2 animate-spin-slow" />
        <span>Time travel is experimental. Results may vary across dimensions.</span>
      </div>
    </div>
  );
};

export default EraSelector;
