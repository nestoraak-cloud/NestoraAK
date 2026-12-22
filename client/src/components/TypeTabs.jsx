import { LISTING_TYPES } from '../lib/listings';

// Rent / Buy switch. Renders nothing while there is only one kind of listing.
export default function TypeTabs({ types, value, onChange }) {
  if (types.length < 2) return null;
  return (
    <div role="group" aria-label="Listing type" className="inline-flex rounded-full border border-[#261f17]/15 bg-white p-1 mb-6">
      {types.map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={t === value}
          onClick={() => onChange(t)}
          className={`rounded-full px-6 py-2 text-sm font-medium transition-colors ${
            t === value ? 'bg-[#261f17] text-[#faf3e7]' : 'text-[#261f17]/70 hover:text-[#261f17]'
          }`}
        >
          {LISTING_TYPES[t].tab}
        </button>
      ))}
    </div>
  );
}
