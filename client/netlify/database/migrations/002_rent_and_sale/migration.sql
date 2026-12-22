-- Rentals alongside sales. For a rental, "price" is the monthly rent.
-- Everything already in the table was priced for sale, so it is backfilled as
-- 'sale'; new rows default to 'rent'.
ALTER TABLE properties ADD COLUMN listing_type TEXT NOT NULL DEFAULT 'sale'
  CHECK (listing_type IN ('rent', 'sale'));
ALTER TABLE properties ALTER COLUMN listing_type SET DEFAULT 'rent';

-- Rental terms; NULL means "not stated".
ALTER TABLE properties ADD COLUMN deposit        DOUBLE PRECISION;
ALTER TABLE properties ADD COLUMN maintenance    DOUBLE PRECISION; -- per month
ALTER TABLE properties ADD COLUMN furnishing     TEXT
  CHECK (furnishing IN ('unfurnished', 'semi-furnished', 'fully-furnished'));
ALTER TABLE properties ADD COLUMN available_from TEXT; -- YYYY-MM-DD

-- Hide (not delete) the four demo homes seeded by migration 001, unless they
-- have been edited since. The admin can switch them back to 'available'.
UPDATE properties SET status = 'hidden'
WHERE updated_at = created_at
  AND (title, price) IN (
    ('Independent Villa in Vasant Vihar', 125000000),
    ('Modern Apartment in Greater Kailash', 32500000),
    ('Family Home in Dwarka Sector 12', 18500000),
    ('Premium Studio in Saket', 8500000)
  );
