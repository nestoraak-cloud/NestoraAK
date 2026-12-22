import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { headingFor, isAvailable, priceLabel, typesIn } from '../lib/listings';
import api from '../lib/api';
import Loader from './Loader';
import NoListings from './NoListings';
import Tilt from './Tilt';

export default function PropertyCarouselSection() {
  const [properties, setProperties] = useState([]);
  const [state, setState] = useState('loading');
  const trackRef = useRef(null);

  useEffect(() => {
    api
      .get('/properties')
      .then(({ data }) => {
        setProperties(data.filter(isAvailable));
        setState('ready');
      })
      .catch(() => setState('failed'));
  }, []);

  function scrollByCards(direction) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector('[data-card]');
    const amount = card ? card.offsetWidth + 20 : 320;
    track.scrollBy({ left: direction * amount, behavior: 'smooth' });
  }

  return (
    <section className="bg-[#faf3e7] py-20 px-6 md:px-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase text-[#d97f2e] font-medium mb-2">
              Delhi NCR
            </p>
            <h2 className="font-display text-3xl md:text-4xl text-[#261f17]">{headingFor(typesIn(properties))}</h2>
          </div>
          {properties.length > 0 && (
            <div className="hidden sm:flex gap-3">
              <button
                type="button"
                onClick={() => scrollByCards(-1)}
                aria-label="Previous"
                className="w-10 h-10 rounded-full border border-[#261f17]/15 flex items-center justify-center text-[#261f17] hover:bg-[#261f17]/5 transition-colors"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => scrollByCards(1)}
                aria-label="Next"
                className="w-10 h-10 rounded-full border border-[#261f17]/15 flex items-center justify-center text-[#261f17] hover:bg-[#261f17]/5 transition-colors"
              >
                →
              </button>
            </div>
          )}
        </div>

        {state === 'loading' ? (
          <Loader />
        ) : properties.length === 0 ? (
          <NoListings failed={state === 'failed'} />
        ) : (
          <div
            ref={trackRef}
            className="no-scrollbar flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4"
          >
            {properties.map((p) => (
              <Tilt key={p.id} data-card max={7} className="snap-start shrink-0 w-[78vw] sm:w-[320px]" innerClassName="h-full">
                <Link
                  to={`/listings/${p.id}`}
                  className="block h-full rounded-xl overflow-hidden border border-[#261f17]/10 bg-white shadow-[0_18px_40px_-20px_rgba(38,31,23,0.35)] hover:shadow-[0_30px_60px_-20px_rgba(217,127,46,0.45)] transition-shadow"
                >
                  <div className="aspect-[4/3] bg-[#261f17]/5">
                    {p.images?.[0] && (
                      <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-[#d97f2e] font-semibold">{priceLabel(p)}</p>
                    <h4 className="font-medium mt-1 text-[#261f17]">{p.title}</h4>
                    <p className="text-sm text-[#261f17]/60 mt-1">{p.address}</p>
                  </div>
                </Link>
              </Tilt>
            ))}
          </div>
        )}

        <Link
          to="/listings"
          className="inline-block mt-8 px-6 py-3 bg-[#261f17] text-[#faf3e7] rounded-full text-sm tracking-wide hover:bg-[#1b1610] transition-colors"
        >
          View All Listings
        </Link>
      </div>
    </section>
  );
}
