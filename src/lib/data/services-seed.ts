import 'server-only';

import type { ServiceItem } from '@/types';
import { INITIAL_SERVICES } from './mock-data';

export const DEFAULT_SERVICE_STARTING_PRICE = 150000;

export const SERVICE_SEED_PRICES: Record<string, number> = {
  'srv-1': 250000,
  'srv-2': 7500000,
  'srv-3': 4500000,
  'srv-4': 5500000,
  'srv-5': 3500000,
  'srv-6': 500000,
  'srv-7': 2500000,
};

export const SEED_SERVICES: ServiceItem[] = INITIAL_SERVICES.map((service) => ({
  ...service,
  starting_price: SERVICE_SEED_PRICES[service.id] ?? 0,
}));
