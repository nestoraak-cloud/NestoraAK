import { useEffect, useState } from 'react';
import MapView from '../components/MapView';
import Loader from '../components/Loader';
import TypeTabs from '../components/TypeTabs';
import { headingFor, isAvailable, typeOf, typesIn } from '../lib/listings';
import api from '../lib/api';

export default function MapPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    api
      .get('/properties')
      .then(({ data }) => setProperties(data.filter(isAvailable)))
      .catch(() => setProperties([]))
      .finally(() => setLoading(false));
  }, []);

  const types = typesIn(properties);
  const type = types.includes(picked) ? picked : types[0];

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <p className="text-xs tracking-[0.3em] uppercase text-[#d97f2e] font-medium mb-2">
        Delhi NCR
      </p>
      <h1 className="font-display text-3xl text-[#261f17] mb-8">{headingFor(types)} on the Map</h1>
      {loading ? (
        <Loader />
      ) : (
        <>
          <TypeTabs types={types} value={type} onChange={setPicked} />
          <MapView properties={properties.filter((p) => typeOf(p) === type)} height="65vh" />
        </>
      )}
    </div>
  );
}
