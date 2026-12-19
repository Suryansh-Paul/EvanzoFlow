let loader;

// Loads the Google Maps JS API (Places library) once. Key comes from VITE_GOOGLE_MAPS_API_KEY.
export function loadGoogleMaps(apiKey) {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.google?.maps?.places) return Promise.resolve(window.google);
  if (!apiKey) return Promise.reject(new Error('Missing Google Maps API key'));
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places&v=weekly`;
      script.async = true;
      script.onload = () => (window.google?.maps?.places ? resolve(window.google) : reject(new Error('Places library unavailable')));
      script.onerror = () => {
        loader = null;
        reject(new Error('Google Maps failed to load'));
      };
      document.head.appendChild(script);
    });
  }
  return loader;
}
