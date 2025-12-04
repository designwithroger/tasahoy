import React, { useState, useEffect, useRef } from 'react';
import { CurrencyType, ExchangeRates } from '../types';
import { CURRENCY_SOURCES } from '../constants';

interface ConverterProps {
  rates: ExchangeRates;
  selectedCurrency: CurrencyType;
}

export const Converter: React.FC<ConverterProps> = ({ rates, selectedCurrency }) => {
  const [amount, setAmount] = useState<string>('1');
  const [result, setResult] = useState<number>(0);
  const [displayedResult, setDisplayedResult] = useState<number>(0);
  const [isInverted, setIsInverted] = useState<boolean>(false);
  const [showCopied, setShowCopied] = useState<boolean>(false);

  const activeSource = CURRENCY_SOURCES.find(s => s.type === selectedCurrency) || CURRENCY_SOURCES[0];
  
  const getActiveRate = (): number => {
    switch (selectedCurrency) {
      case CurrencyType.EUR_BCV:
        return rates.eur_bcv;
      case CurrencyType.USDT_BINANCE:
        return rates.usdt_binance;
      case CurrencyType.USD_BCV:
      default:
        return rates.usd_bcv;
    }
  };

  const activeRate = getActiveRate();

  // Calculate target result
  useEffect(() => {
    const numAmount = parseFloat(amount.replace(/,/g, '.')) || 0;
    const calc = isInverted 
      ? (activeRate > 0 ? numAmount / activeRate : 0) 
      : numAmount * activeRate;
    setResult(calc);
  }, [amount, activeRate, isInverted]);

  // Animate displayedResult towards result
  useEffect(() => {
    const startValue = displayedResult;
    const endValue = result;

    if (Math.abs(endValue - startValue) < 0.01) {
      setDisplayedResult(endValue);
      return;
    }

    let animationFrame: number;
    const startTime = performance.now();
    const duration = 400; // ms

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      
      const current = startValue + (endValue - startValue) * ease;
      setDisplayedResult(current);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setDisplayedResult(endValue);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, [result]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow only numbers and one decimal point
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setAmount(value);
    }
  };

  const handleSwap = () => {
    setIsInverted(!isInverted);
  };

  const handleCopy = () => {
    if (result === 0) return;
    // Copy the exact calculated result, but formatted
    const textToCopy = result.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    navigator.clipboard.writeText(textToCopy).then(() => {
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    });
  };

  const getForeignSymbol = () => {
    if (selectedCurrency === CurrencyType.EUR_BCV) return '€';
    return '$';
  };

  const getInputSymbol = () => isInverted ? 'Bs.' : getForeignSymbol();
  const getOutputPrefix = () => isInverted ? getForeignSymbol() : 'Bs.';
  const currencyCode = selectedCurrency === CurrencyType.EUR_BCV ? 'EUR' : selectedCurrency === CurrencyType.USDT_BINANCE ? 'USDT' : 'USD';

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 sm:p-8 mt-6">
      <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-center justify-between">
        
        {/* Input Section */}
        <div className="w-full sm:w-1/2 space-y-3 group">
          <label className="block text-sm font-bold text-slate-500 group-focus-within:text-emerald-600 uppercase tracking-wider pl-1 transition-colors duration-300">
            Monto en {isInverted ? 'Bolívares' : activeSource.name.split(' ')[0]}
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5 z-10">
              <span className={`font-black group-focus-within:text-emerald-600 transition-colors duration-300 text-slate-400 ${isInverted ? 'text-xl' : 'text-3xl'}`}>
                {getInputSymbol()}
              </span>
            </div>
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={handleInputChange}
              className="block w-full rounded-2xl border-2 border-slate-200 bg-slate-50 pl-16 pr-24 py-5 text-4xl font-bold text-slate-900 placeholder-slate-300 outline-none transition-all duration-300 ease-out focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/20 focus:-translate-y-1 focus:shadow-xl focus:shadow-emerald-500/10"
              placeholder="0.00"
            />
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
              <span className="text-xs font-bold text-slate-500 group-focus-within:text-emerald-600 group-focus-within:bg-emerald-50 transition-colors duration-300 bg-slate-200/60 px-2 py-1.5 rounded-md uppercase tracking-wide">
                {isInverted ? 'VES' : currencyCode}
              </span>
            </div>
          </div>
        </div>

        {/* Swap Button */}
        <div className="relative flex items-center justify-center -my-3 sm:my-0 sm:pt-8 z-10">
           {/* Mobile divider line behind button */}
           <div className="absolute inset-0 flex items-center sm:hidden" aria-hidden="true">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          
          <button 
            onClick={handleSwap}
            className="relative bg-white border-2 border-slate-200 rounded-full p-3 text-slate-400 hover:text-emerald-500 hover:border-emerald-500 hover:bg-emerald-50 transition-all duration-200 shadow-sm group focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 hover:rotate-180"
            title="Invertir conversión"
          >
            <svg 
                className={`w-6 h-6 transform`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
          </button>
        </div>

        {/* Output Section */}
        <div className="w-full sm:w-1/2 space-y-2 text-right">
          <label className="block text-sm font-medium text-slate-500 uppercase tracking-wide transition-all">
            Monto en {isInverted ? activeSource.name.split(' ')[0] : 'Bolívares'}
          </label>
          <div className="flex flex-col items-end justify-center h-24 px-2">
            <div className="flex items-center gap-3">
               {/* Result Value */}
                <span className="text-4xl sm:text-5xl font-black text-emerald-600 break-all leading-tight">
                <span className="text-2xl sm:text-3xl text-emerald-500/80 mr-1 align-top font-bold">
                    {getOutputPrefix()}
                </span>
                {displayedResult.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                
                {/* Copy Button */}
                <button
                    onClick={handleCopy}
                    className="flex-shrink-0 p-2 text-slate-300 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                    title="Copiar resultado"
                >
                    {showCopied ? (
                        <svg className="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    ) : (
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                        </svg>
                    )}
                </button>
            </div>
            
            <span className="text-sm text-slate-400 font-medium mt-1">
              Tasa: {activeRate.toLocaleString('es-VE', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};