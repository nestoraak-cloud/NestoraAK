import { useState } from 'react';
import api from '../../lib/api';
import { FURNISHING_LABELS, LISTING_TYPES, STATUS_LABELS, priceLabel, typeOf } from '../../lib/listings';

const emptyForm = {
  listingType: 'rent',
  title: '',
  description: '',
  price: '',
  address: '',
  lat: '',
  lng: '',
  bedrooms: '',
  bathrooms: '',
  areaSqft: '',
  status: 'available',
  images: [],
  deposit: '',
  maintenance: '',
  furnishing: '',
  availableFrom: '',
};

const inputClass = 'block w-full border border-black/15 rounded-lg px-3 py-2 text-sm bg-white';

// The database uses null for "not stated"; inputs need ''.
function toForm(property) {
  if (!property) return emptyForm;
  const form = { ...emptyForm, listingType: typeOf(property) };
  for (const key of Object.keys(emptyForm)) form[key] = property[key] ?? form[key];
  return form;
}

const numberOrNull = (v) => (v === '' || v === null ? null : Number(v));

function Field({ label, hint, children }) {
  return (
    <label className="block text-sm text-black/70">
      <span className="block mb-1">
        {label}
        {hint && <span className="text-black/60"> ({hint})</span>}
      </span>
      {children}
    </label>
  );
}

export default function PropertyForm({ initial, onSaved, onCancel }) {
  const [form, setForm] = useState(() => toForm(initial));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const rent = form.listingType === 'rent';

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function bind(field) {
    return { value: form[field], onChange: (e) => update(field, e.target.value), className: inputClass };
  }

  function changeType(listingType) {
    setForm((f) => ({
      ...f,
      listingType,
      // "sold" makes no sense for a rental, nor "rented" for a sale
      status: f.status === LISTING_TYPES[f.listingType].closed ? LISTING_TYPES[listingType].closed : f.status,
    }));
  }

  async function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append('image', file);
      const { data: res } = await api.post('/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      update('images', [...form.images, res.url]);
    } catch {
      alert('Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  function removeImage(idx) {
    update('images', form.images.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      price: Number(form.price),
      lat: numberOrNull(form.lat),
      lng: numberOrNull(form.lng),
      deposit: rent ? numberOrNull(form.deposit) : null,
      maintenance: rent ? numberOrNull(form.maintenance) : null,
      furnishing: (rent && form.furnishing) || null,
      availableFrom: (rent && form.availableFrom) || null,
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      areaSqft: Number(form.areaSqft),
    };
    try {
      if (initial?.id) {
        await api.put(`/properties/${initial.id}`, payload);
      } else {
        await api.post('/properties', payload);
      }
      onSaved();
    } catch (err) {
      alert(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 border border-black/10 rounded-xl p-6">
      <fieldset>
        <legend className="text-sm text-black/70 mb-1">This property is</legend>
        <div className="flex gap-6">
          {Object.entries(LISTING_TYPES).map(([value, { label }]) => (
            <label key={value} className="flex items-center gap-2 py-2 text-sm">
              <input
                type="radio"
                name="listingType"
                value={value}
                checked={form.listingType === value}
                onChange={() => changeType(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Title">
        <input {...bind('title')} required />
      </Field>
      <Field label="Description">
        <textarea rows={3} {...bind('description')} />
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label={rent ? 'Monthly rent (₹)' : 'Sale price (₹)'}>
          <input type="number" min="1" step="any" {...bind('price')} required />
          {form.price > 0 && (
            <span className="block mt-1 text-xs text-black/60">
              Shows as {priceLabel({ price: form.price, listingType: form.listingType })}
            </span>
          )}
        </Field>
        <Field label="Status">
          <select {...bind('status')}>
            {['available', LISTING_TYPES[form.listingType].closed, 'hidden'].map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
                {s === 'hidden' ? ' (only you can see it)' : ''}
              </option>
            ))}
          </select>
        </Field>
        {rent && (
          <>
            <Field label="Security deposit (₹)" hint="optional">
              <input type="number" min="0" step="any" {...bind('deposit')} />
            </Field>
            <Field label="Maintenance per month (₹)" hint="optional, 0 if included">
              <input type="number" min="0" step="any" {...bind('maintenance')} />
            </Field>
            <Field label="Furnishing" hint="optional">
              <select {...bind('furnishing')}>
                <option value="">Not stated</option>
                {Object.entries(FURNISHING_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Available from" hint="optional">
              <input type="date" {...bind('availableFrom')} />
            </Field>
          </>
        )}
        <Field label="Address">
          <input {...bind('address')} required />
        </Field>
        <Field label="Area (sqft)">
          <input type="number" min="1" {...bind('areaSqft')} required />
        </Field>
        <Field label="Bedrooms">
          <input type="number" min="0" {...bind('bedrooms')} required />
        </Field>
        <Field label="Bathrooms">
          <input type="number" min="0" {...bind('bathrooms')} required />
        </Field>
        <Field label="Latitude" hint="optional, for the map">
          <input type="number" step="any" {...bind('lat')} />
        </Field>
        <Field label="Longitude" hint="optional, for the map">
          <input type="number" step="any" {...bind('lng')} />
        </Field>
      </div>

      <div>
        <label className="text-sm text-black/60 block mb-2">Images</label>
        <div className="flex flex-wrap gap-2 mb-2">
          {form.images.map((img, i) => (
            <div key={i} className="relative w-16 h-16 rounded overflow-hidden border border-black/10">
              <img src={img} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-0 right-0 bg-black/70 text-white text-xs w-4 h-4 flex items-center justify-center"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
        {uploading && <span className="text-xs text-black/50 ml-2">Uploading…</span>}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 bg-black text-white rounded-full text-sm disabled:opacity-50"
        >
          {saving ? 'Saving…' : initial?.id ? 'Update' : 'Create'}
        </button>
        <button type="button" onClick={onCancel} className="px-5 py-2 border border-black/15 rounded-full text-sm">
          Cancel
        </button>
      </div>
    </form>
  );
}
