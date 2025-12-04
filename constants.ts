import { CurrencyType, ExchangeRates, RateSource } from './types';

export const DEFAULT_RATES: ExchangeRates = {
  usd_bcv: 36.50, // Fallback placeholder
  eur_bcv: 39.20, // Fallback placeholder
  usdt_binance: 38.50, // Fallback placeholder
  last_updated: new Date().toISOString()
};

export const CURRENCY_SOURCES: RateSource[] = [
  {
    name: "Dólar BCV",
    type: CurrencyType.USD_BCV,
    icon: "🇺🇸",
    label: "Tasa Oficial Banco Central"
  },
  {
    name: "Euro BCV",
    type: CurrencyType.EUR_BCV,
    icon: "🇪🇺",
    label: "Tasa Oficial Banco Central"
  },
  {
    name: "USDT Binance",
    type: CurrencyType.USDT_BINANCE,
    icon: "₮",
    label: "Promedio P2P Binance"
  }
];