export enum CurrencyType {
  USD_BCV = 'USD_BCV',
  EUR_BCV = 'EUR_BCV',
  USDT_BINANCE = 'USDT_BINANCE'
}

export interface ExchangeRates {
  usd_bcv: number;
  eur_bcv: number;
  usdt_binance: number;
  last_updated: string;
}

export interface RateSource {
  name: string;
  type: CurrencyType;
  icon: string; // Emoji or SVG path
  label: string;
}

export interface SearchResult {
    rates: ExchangeRates;
    sources: { title: string; uri: string }[];
}