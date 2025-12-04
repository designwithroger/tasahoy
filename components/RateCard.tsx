import React from 'react';
import { CurrencyType, RateSource } from '../types';

interface RateCardProps {
  source: RateSource;
  rate: number;
  isSelected: boolean;
  onSelect: (type: CurrencyType) => void;
}

export const RateCard: React.FC<RateCardProps> = ({ source, rate, isSelected, onSelect }) => {
  return (
    <button
      onClick={() => onSelect(source.type)}
      className={`relative flex flex-col items-start p-4 rounded-xl border-2 transition-all duration-200 w-full sm:w-1/3 text-left bg-white
        ${isSelected 
          ? 'border-emerald-500 shadow-md ring-1 ring-emerald-500' 
          : 'border-transparent hover:border-emerald-200 shadow-sm'
        }
      `}
    >
      <div className="flex justify-between w-full mb-2">
        <span className="text-2xl filter drop-shadow-sm">{source.icon}</span>
        {isSelected && (
          <span className="flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
        )}
      </div>
      <h3 className="text-sm font-semibold text-slate-700">{source.name}</h3>
      <p className="text-xs text-slate-500 mb-2">{source.label}</p>
      <p className="text-xl font-bold text-slate-900 mt-auto">
        Bs. {rate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
    </button>
  );
};