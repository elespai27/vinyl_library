
export type MarketPulse = 'hot' | 'balanced' | 'cold';
export interface Vinyl {
  id?: string;
  releaseId?: number;
  estimatedValue?: number;
  currency?: string;
  marketLowestPrice?: number;
  marketNumForSale?: number;
  marketHave?: number;
  marketWant?: number;
  marketPulse?: MarketPulse;
  priceUpdatedAt?: string;
  mediaCondition?: string;
  title: string;
  artist: string;
  year?: number;
  label?: string;
  genre?: string;
  format?: string;
  coverUrl?: string;
  barcode?: string;
  uid: string;
}
