import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL } from '../lib/contact';

// Shown when there is nothing to list yet, or when the list failed to load.
export default function NoListings({ failed }) {
  return (
    <p className="text-[#261f17]/70 py-10">
      {failed
        ? 'Listings could not be loaded right now. Please try again shortly, or call '
        : 'New rental homes are being added. Tell us what you are looking for on '}
      <a href={`tel:${CONTACT_PHONE_TEL}`} className="font-medium text-[#261f17] underline whitespace-nowrap">
        {CONTACT_PHONE_DISPLAY}
      </a>
      .
    </p>
  );
}
