import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { GOOGLE_MAPS_KEY } from '../../constants';
import { loadGoogleMaps } from '../../utils/googleMaps';

/**
 * Isolated, reusable place picker (Google Places Autocomplete).
 *
 * Emits: { locationName, address, latitude, longitude, placeId }
 *
 * IMPORTANT: the current Spring `InterviewRequest` has no location fields. This component is
 * therefore NOT wired into the request payload anywhere. When the backend gains a location
 * field, pass `value` into interviewService (and extend its `pick`) — nothing else changes.
 */
export default function InterviewLocationPicker({ value, onChange, label = 'Location' }) {
  const input = useRef(null);
  const [state, setState] = useState(GOOGLE_MAPS_KEY ? 'loading' : 'disabled');

  useEffect(() => {
    if (!GOOGLE_MAPS_KEY) return undefined;
    let autocomplete;
    let listener;
    loadGoogleMaps(GOOGLE_MAPS_KEY)
      .then((google) => {
        if (!input.current) return;
        autocomplete = new google.maps.places.Autocomplete(input.current, { fields: ['name', 'formatted_address', 'geometry', 'place_id'] });
        listener = autocomplete.addListener('place_changed', () => {
          const place = autocomplete.getPlace();
          if (!place?.geometry) return;
          onChange?.({
            locationName: place.name || '',
            address: place.formatted_address || '',
            latitude: place.geometry.location.lat(),
            longitude: place.geometry.location.lng(),
            placeId: place.place_id || '',
          });
        });
        setState('ready');
      })
      .catch(() => setState('error'));
    return () => listener?.remove?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === 'disabled') return null;

  return (
    <div>
      <label htmlFor="interview-location" className="mb-1.5 block text-[13px] font-medium text-fg-2">{label} <span className="text-fg-3">(preview)</span></label>
      <div className="relative">
        <MapPin size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-3" aria-hidden="true" />
        <input id="interview-location" ref={input} className="field-control pl-10" placeholder={state === 'error' ? 'Google Maps is unavailable' : 'Search for a place'} disabled={state === 'error'} autoComplete="off" />
      </div>
      {value?.address && <p className="mt-2 text-xs text-fg-2">{value.locationName} — {value.address}</p>}
      <p className="mt-1.5 text-xs text-fg-3">Not saved yet: the interview API has no location field.</p>
    </div>
  );
}
