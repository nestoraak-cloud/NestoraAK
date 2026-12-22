import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import Loader from '../components/Loader';
import NoListings from '../components/NoListings';
import TypeTabs from '../components/TypeTabs';
import { LISTING_TYPES, isAvailable, typeOf, typesIn } from '../lib/listings';
import api from '../lib/api';

const NO_FILTERS = { minPrice: '', maxPrice: '', bedrooms: '' };

export default function Listings() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    api
      .get('/properties')
      .then(({ data }) => setProperties(data))
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  const types = typesIn(properties);
  const wanted = searchParams.get('type');
  const type = types.includes(wanted) ? wanted : types[0] || 'rent';

  const shown = properties
    .filter(
      (p) =>
        typeOf(p) === type &&
        (!filters.minPrice || p.price >= Number(filters.minPrice)) &&
        (!filters.maxPrice || p.price <= Number(filters.maxPrice)) &&
        (!filters.bedrooms || p.bedrooms >= Number(filters.bedrooms))
    )
    // homes you can still get come first
    .sort((a, b) => isAvailable(b) - isAvailable(a));

  function changeType(t) {
    // a monthly budget means nothing for a sale price, and vice versa
    setFilters((f) => ({ ...f, minPrice: '', maxPrice: '' }));
    setSearchParams({ type: t }, { replace: true });
  }

  const unit = type === 'rent' ? '₹ / month' : '₹';

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <p className="text-xs tracking-[0.3em] uppercase text-[#d97f2e] font-medium mb-2">
        Delhi NCR
      </p>
      <h1 className="font-display text-3xl text-[#261f17] mb-8">{LISTING_TYPES[type].heading}</h1>

      {loading ? (
        <Loader />
      ) : properties.length === 0 ? (
        <NoListings failed={failed} />
      ) : (
        <>
          <TypeTabs types={types} value={type} onChange={changeType} />

          <div className="flex flex-wrap gap-4 mb-10">
            <input
              type="number"
              min="0"
              aria-label={`Minimum price (${unit})`}
              placeholder={`Min (${unit})`}
              value={filters.minPrice}
              onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
              className="border border-[#261f17]/15 rounded-full px-4 py-2 text-sm w-44"
            />
            <input
              type="number"
              min="0"
              aria-label={`Maximum price (${unit})`}
              placeholder={`Max (${unit})`}
              value={filters.maxPrice}
              onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
              className="border border-[#261f17]/15 rounded-full px-4 py-2 text-sm w-44"
            />
            <select
              aria-label="Bedrooms"
              value={filters.bedrooms}
              onChange={(e) => setFilters((f) => ({ ...f, bedrooms: e.target.value }))}
              className="border border-[#261f17]/15 rounded-full px-4 py-2 text-sm"
            >
              <option value="">Any bedrooms</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}+ bd
                </option>
              ))}
            </select>
          </div>

          {shown.length === 0 ? (
            <p className="text-[#261f17]/70">No properties match these filters.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {shown.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
