import { formatINR } from './currency';

// One place for everything that differs between a rental and a sale.
export const LISTING_TYPES = {
  rent: { label: 'For rent', tab: 'Rent', heading: 'Homes for Rent', price: 'Monthly rent', closed: 'rented' },
  sale: { label: 'For sale', tab: 'Buy', heading: 'Homes for Sale', price: 'Sale price', closed: 'sold' },
};

export const STATUS_LABELS = {
  available: 'Available',
  rented: 'Rented out',
  sold: 'Sold',
  hidden: 'Hidden',
};

export const FURNISHING_LABELS = {
  unfurnished: 'Unfurnished',
  'semi-furnished': 'Semi-furnished',
  'fully-furnished': 'Fully furnished',
};

export const isAvailable = (property) => property.status === 'available';

export function typeOf(property) {
  return LISTING_TYPES[property.listingType] ? property.listingType : 'sale';
}

export function priceLabel(property) {
  const amount = formatINR(property.price);
  return typeOf(property) === 'rent' ? `${amount}/month` : amount;
}

// The types that have something on show. Sales appear on the site by
// themselves once the first sale listing is added.
export function typesIn(properties) {
  return Object.keys(LISTING_TYPES).filter((t) => properties.some((p) => typeOf(p) === t));
}

export function headingFor(types) {
  return types.length > 1 ? 'Homes for Rent & Sale' : LISTING_TYPES[types[0] || 'rent'].heading;
}

export function availableFromLabel(date) {
  if (!date) return null;
  const [y, m, d] = date.split('-').map(Number);
  const day = new Date(y, m - 1, d);
  if (day <= new Date()) return 'Ready to move in';
  return day.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
