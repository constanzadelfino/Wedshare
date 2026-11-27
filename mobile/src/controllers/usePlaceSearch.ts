import { useEffect, useRef, useState } from 'react';

import { PlaceDetails, PlaceSuggestion } from '../models/Place';
import { ApiError } from '../services/apiClient';
import { getPlaceDetails, newPlacesSessionToken, searchPlaces } from '../services/placesService';

const SEARCH_DELAY_MS = 350;

// Búsqueda de lugares en Google Maps mientras se escribe: sugerencias y el lugar elegido.
// Si la búsqueda no está configurada en la API, deja de intentar y el texto queda escrito a mano.
export function usePlaceSearch() {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [place, setPlace] = useState<PlaceDetails | null>(null);
  const sessionToken = useRef(newPlacesSessionToken());
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (searchTimer.current) {
      clearTimeout(searchTimer.current);
    }
  }, []);

  // Al escribir se pierde el lugar elegido y se buscan sugerencias nuevas.
  function search(value: string) {
    setPlace(null);
    if (searchTimer.current) {
      clearTimeout(searchTimer.current);
    }
    if (unavailable || value.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        setSuggestions(await searchPlaces(value.trim(), sessionToken.current));
      } catch (error) {
        setSuggestions([]);
        if (error instanceof ApiError && error.status === 503) {
          setUnavailable(true);
        }
      } finally {
        setSearching(false);
      }
    }, SEARCH_DELAY_MS);
  }

  // Trae el detalle del lugar elegido. Devuelve null si falla.
  async function select(suggestion: PlaceSuggestion) {
    setSuggestions([]);
    let details: PlaceDetails | null = null;
    try {
      details = await getPlaceDetails(suggestion.placeId, sessionToken.current);
      setPlace(details);
    } catch {
      setPlace(null);
    }
    // La próxima búsqueda es una sesión nueva para Google.
    sessionToken.current = newPlacesSessionToken();
    return details;
  }

  return { suggestions, searching, unavailable, place, search, select };
}
