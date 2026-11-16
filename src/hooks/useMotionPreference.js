import { useSyncExternalStore } from 'react';

const query = '(prefers-reduced-motion: reduce)';

function subscribe(listener) {
  const preference = window.matchMedia(query);
  preference.addEventListener('change', listener);
  return () => preference.removeEventListener('change', listener);
}

function readPreference() {
  return window.matchMedia(query).matches;
}

function readServerPreference() {
  return true;
}

export default function useMotionPreference() {
  return useSyncExternalStore(subscribe, readPreference, readServerPreference);
}
