import React, { useState, useEffect, useCallback } from 'react';
import { CurrencyType, ExchangeRates, SearchResult } from './types';
import { CURRENCY_SOURCES, DEFAULT_RATES } from './constants';
import { fetchRatesWithGemini } from './services/geminiService';
import { RateCard } from './components/RateCard';
import { Converter } from './components/Converter';

const App: React.FC = () => {
  const [rates, setRates] = useState<ExchangeRates>(DEFAULT_RATES);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyType>(CurrencyType.USD_BCV);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [sources, setSources] = useState<{ title: string; uri: string }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadRates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data: SearchResult = await fetchRatesWithGemini();
      setRates(data.rates);
      setSources(data.sources);
      setLastUpdated(new Date());
    } catch (err) {
      console.error(err);
      setError("No pudimos actualizar las tasas automáticamente. Usando valores referenciales.");
      // Keep default rates or previously loaded rates
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getRateValue = (type: CurrencyType) => {
    switch (type) {
      case CurrencyType.EUR_BCV: return rates.eur_bcv;
      case CurrencyType.USDT_BINANCE: return rates.usdt_binance;
      default: return rates.usd_bcv;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-12">
      {/* Header Background */}
      <div className="bg-slate-900 text-white pb-24 pt-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-3">
              <div className="bg-emerald-500 p-2 rounded-lg shadow-lg shadow-emerald-500/20">
                 <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                 </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight leading-none">TasaHoy</h1>
                <span className="text-xs text-slate-400 font-medium tracking-wide">VENEZUELA</span>
              </div>
            </div>
            
            <button 
              onClick={loadRates}
              disabled={isLoading}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${isLoading ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}
              `}
            >
              <svg className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>{isLoading ? 'Actualizando...' : 'Actualizar'}</span>
            </button>
          </div>
          
          <div className="space-y-1">
            <p className="text-slate-400 text-sm">
              Tu calculadora de confianza para BCV y Binance.
            </p>
            {lastUpdated && (
              <p className="text-emerald-400 text-xs font-mono">
                Última actualización: {lastUpdated.toLocaleTimeString()}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16">
        
        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r shadow-sm">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-amber-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Dropdown Selector (Visible on mobile only) */}
        <div className="block sm:hidden mb-6">
          <label className="block text-sm font-medium text-white/90 mb-2">Seleccionar Moneda</label>
          <div className="relative">
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value as CurrencyType)}
              className="block w-full appearance-none rounded-xl border-0 bg-white py-4 pl-4 pr-10 text-base text-slate-900 shadow-lg ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-emerald-500 sm:text-sm sm:leading-6"
            >
              {CURRENCY_SOURCES.map((source) => (
                <option key={source.type} value={source.type}>
                  {source.icon} {source.name} (Bs. {getRateValue(source.type).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
              <svg className="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 3a.75.75 0 01.55.24l3.25 3.5a.75.75 0 11-1.1 1.02L10 4.852 7.3 7.76a.75.75 0 01-1.1-1.02l3.25-3.5A.75.75 0 0110 3zm-3.76 9.2a.75.75 0 011.06.04l2.7 2.908 2.7-2.908a.75.75 0 111.1 1.02l-3.25 3.5a.75.75 0 01-1.1 0l-3.25-3.5a.75.75 0 01.04-1.06z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>

        {/* Desktop Cards (Hidden on mobile) */}
        <div className="hidden sm:flex flex-row gap-4 mb-6">
          {CURRENCY_SOURCES.map((source) => (
            <RateCard
              key={source.type}
              source={source}
              rate={getRateValue(source.type)}
              isSelected={selectedCurrency === source.type}
              onSelect={setSelectedCurrency}
            />
          ))}
        </div>

        {/* Converter Main UI */}
        <Converter rates={rates} selectedCurrency={selectedCurrency} />

        {/* Sources Footer */}
        {sources.length > 0 && (
          <div className="mt-8 text-center">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Fuentes detectadas por IA</h4>
            <div className="flex flex-wrap justify-center gap-2">
              {sources.slice(0, 3).map((source, index) => (
                <a 
                  key={index} 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-200 text-slate-600 hover:bg-emerald-100 hover:text-emerald-700 transition-colors truncate max-w-[200px]"
                >
                  <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                    <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                  </svg>
                  {source.title}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Developer Footer */}
        <div className="mt-12 pt-6 border-t border-slate-200 text-center">
            <p className="text-sm text-slate-500">
                Developed By{' '}
                <a 
                    href="https://capybaracreative.xyz" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="font-bold text-emerald-600 hover:text-emerald-500 transition-colors"
                >
                    Capybara Creative
                </a>
            </p>
        </div>

      </div>
    </div>
  );
};

export default App;