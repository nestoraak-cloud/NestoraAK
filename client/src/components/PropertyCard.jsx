import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FURNISHING_LABELS, LISTING_TYPES, STATUS_LABELS, isAvailable, priceLabel, typeOf } from '../lib/listings';

export default function PropertyCard({ property }) {
  const image = property.images?.[0];
  const open = isAvailable(property);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5 }}
    >
      <Link
        to={`/listings/${property.id}`}
        className="block group rounded-xl overflow-hidden border border-[#261f17]/10 bg-white hover:shadow-xl transition-shadow"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-[#261f17]/5">
          <span
            className={`absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-xs font-semibold ${
              open ? 'bg-[#faf3e7] text-[#261f17]' : 'bg-[#261f17] text-[#faf3e7]'
            }`}
          >
            {open ? LISTING_TYPES[typeOf(property)].label : STATUS_LABELS[property.status]}
          </span>
          {image ? (
            <img
              src={image}
              alt={property.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#261f17]/30 text-sm">
              No image
            </div>
          )}
        </div>
        <div className="p-4">
          <p className="text-[#d97f2e] font-semibold">{priceLabel(property)}</p>
          <h3 className="font-medium mt-1 text-[#261f17]">{property.title}</h3>
          <p className="text-sm text-[#261f17]/60 mt-1">{property.address}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#261f17]/70 mt-3">
            <span>{property.bedrooms} bd</span>
            <span>{property.bathrooms} ba</span>
            <span>{property.areaSqft} sqft</span>
            {property.furnishing && <span>{FURNISHING_LABELS[property.furnishing]}</span>}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
