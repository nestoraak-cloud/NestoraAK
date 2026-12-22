import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Loader from '../components/Loader';
import MapView from '../components/MapView';
import api from '../lib/api';
import { formatINR } from '../lib/currency';
import {
  FURNISHING_LABELS,
  LISTING_TYPES,
  STATUS_LABELS,
  availableFromLabel,
  isAvailable,
  priceLabel,
  typeOf,
} from '../lib/listings';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, whatsappLink } from '../lib/contact';

export default function PropertyDetail() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/properties/${id}`)
      .then(({ data }) => setProperty(data))
      .catch(() => setProperty(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader />;
  if (!property) return <p className="text-center py-24">Property not found.</p>;

  const images = property.images?.length ? property.images : [];
  const type = typeOf(property);
  const open = isAvailable(property);
  // rental terms, leaving out whatever was not filled in
  const terms = [
    ['Security deposit', property.deposit != null && (property.deposit ? formatINR(property.deposit) : 'None')],
    [
      'Maintenance',
      property.maintenance != null &&
        (property.maintenance ? `${formatINR(property.maintenance)}/month` : 'Included in rent'),
    ],
    ['Furnishing', FURNISHING_LABELS[property.furnishing]],
    ['Available from', open && availableFromLabel(property.availableFrom)],
  ].filter(([, value]) => value);

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <div className="rounded-xl overflow-hidden bg-[#261f17]/5 aspect-video mb-3">
        {images[activeImage] ? (
          <img src={images[activeImage]} alt={property.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#261f17]/30">No image</div>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 mb-10 overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveImage(i)}
              className={`w-20 h-16 rounded-md overflow-hidden border-2 shrink-0 ${
                i === activeImage ? 'border-[#d97f2e]' : 'border-transparent'
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="md:col-span-2">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#261f17]/70">
            {open ? LISTING_TYPES[type].label : STATUS_LABELS[property.status]}
          </p>
          <p className="text-[#d97f2e] text-xl font-semibold">{priceLabel(property)}</p>
          <h1 className="font-display text-3xl text-[#261f17] mt-1">{property.title}</h1>
          <p className="text-[#261f17]/60 mt-1">{property.address}</p>

          <div className="flex gap-6 mt-6 text-sm text-[#261f17]/70">
            <span>{property.bedrooms} bedrooms</span>
            <span>{property.bathrooms} bathrooms</span>
            <span>{property.areaSqft} sqft</span>
          </div>

          {type === 'rent' && terms.length > 0 && (
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[#261f17]/10 py-6">
              {terms.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-[#261f17]/70">{label}</dt>
                  <dd className="mt-1 font-semibold text-[#261f17]">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <p className="mt-6 leading-relaxed text-[#261f17]/80 whitespace-pre-line">
            {property.description}
          </p>

          {property.lat && property.lng && (
            <div className="mt-10">
              <MapView
                properties={[property]}
                center={[property.lat, property.lng]}
                zoom={14}
                height="320px"
              />
            </div>
          )}
        </div>

        <aside className="border border-[#261f17]/10 rounded-xl p-6 h-fit bg-white">
          <h3 className="font-medium mb-2 text-[#261f17]">{open ? 'Interested in this property?' : 'Looking for something similar?'}</h3>
          <p className="text-sm text-[#261f17]/60 mb-4">
            {open
              ? 'Call or message us directly to get more details or schedule a viewing.'
              : `This home is ${LISTING_TYPES[type].closed}. Tell us what you need and we will help you find another.`}
          </p>
          <div className="space-y-3">
            <a
              href={`tel:${CONTACT_PHONE_TEL}`}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-[#261f17] text-[#faf3e7] rounded-full text-sm hover:bg-[#1b1610] transition-colors"
            >
              Call {CONTACT_PHONE_DISPLAY}
            </a>
            <a
              href={whatsappLink(
                open
                  ? `Hi, I'm interested in ${type === 'rent' ? 'renting' : 'buying'} "${property.title}" (${property.address}). Could you share more details?`
                  : `Hi, I saw "${property.title}" (${property.address}), which is ${LISTING_TYPES[type].closed}. Do you have something similar?`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-6 py-3 bg-[#25D366] text-white rounded-full text-sm hover:bg-[#1ebe5a] transition-colors"
            >
              WhatsApp Us
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
