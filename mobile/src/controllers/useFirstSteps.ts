import { router } from 'expo-router';
import { useState } from 'react';

import { useAuth } from '../context/AuthContext';
import { PlaceSuggestion } from '../models/Place';
import { ApiError } from '../services/apiClient';
import { createEventItem } from '../services/eventItemService';
import { createEvent } from '../services/eventService';
import { hasPostponedFirstSteps, postponeFirstSteps } from '../services/onboardingStorage';
import { displayDateToIso, formatDateInput, formatTimeInput, isValidTime, todayIso } from '../utils/date';
import { usePlaceSearch } from './usePlaceSearch';

// Las preguntas de los primeros pasos, una por pantalla, después del saludo.
export const FIRST_STEPS_QUESTIONS = ['names', 'date', 'venue'] as const;
type Question = (typeof FIRST_STEPS_QUESTIONS)[number];

// Primeros pasos (onboarding después del registro): un saludo y tres preguntas, una por pantalla
// (nombres, fecha y lugar). Con eso se crea el casamiento y sigue con Elegí una plantilla.
// Los nombres sirven de nombre del evento y de nombres de los novios en la invitación; lo demás
// (los módulos) queda con los valores de siempre, Google Calendar sin conectar, y se cambia después.
// El lugar se puede buscar en Google Maps: si lo eligen de ahí y ponen la hora, también se crea
// el Festejo con la dirección, para el "Cómo llegar" de la invitación.
export function useFirstSteps() {
  const { user } = useAuth();
  // 0 es el saludo; 1 a 3, las preguntas.
  const [step, setStep] = useState(0);
  const [names, setNames] = useState('');
  const [date, setDate] = useState('');
  const [venue, setVenue] = useState('');
  const [time, setTime] = useState('');
  const places = usePlaceSearch();
  const [fieldError, setFieldError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const question: Question | null = step === 0 ? null : FIRST_STEPS_QUESTIONS[step - 1];
  const firstName = user?.name?.trim().split(/\s+/)[0];

  // Revisa la respuesta de la pregunta actual; devuelve el mensaje de error, si hay.
  function check(current: Question) {
    if (current === 'names') {
      return names.trim() ? undefined : 'Escribí sus nombres.';
    }
    if (current === 'date') {
      const isoDate = displayDateToIso(date);
      if (!date) {
        return 'Escribí la fecha.';
      }
      if (!isoDate) {
        return 'Revisá la fecha: tiene que ser DD/MM/AAAA.';
      }
      return isoDate < todayIso() ? 'La fecha ya pasó. Elegí una fecha futura.' : undefined;
    }
    if (!venue.trim()) {
      return 'Escribí el salón o la dirección.';
    }
    return time && !isValidTime(time) ? 'Revisá la hora: tiene que ser HH:MM.' : undefined;
  }

  function changeVenue(value: string) {
    setVenue(value);
    places.search(value);
  }

  // Al elegir una sugerencia, el lugar queda con el nombre de Google Maps.
  async function selectPlace(suggestion: PlaceSuggestion) {
    const details = await places.select(suggestion);
    setVenue(details?.name ?? suggestion.mainText);
  }

  async function next() {
    setFormError(undefined);
    if (!question) {
      setStep(1);
      return;
    }
    const error = check(question);
    setFieldError(error);
    if (error) {
      return;
    }
    if (step < FIRST_STEPS_QUESTIONS.length) {
      setStep(step + 1);
      return;
    }
    await create();
  }

  function back() {
    setFieldError(undefined);
    setFormError(undefined);
    setStep(Math.max(0, step - 1));
  }

  async function create() {
    const isoDate = displayDateToIso(date);
    if (!isoDate) {
      return;
    }
    setLoading(true);
    try {
      await createEvent({
        name: names.trim(),
        coupleNames: names.trim(),
        date: isoDate,
        venue: venue.trim(),
        playlistEnabled: true,
        giftsEnabled: false,
      });
      const place = places.place;
      if (place && isValidTime(time)) {
        // Si falla, el casamiento ya está creado: el Festejo se puede sumar después en Eventos.
        await createEventItem({
          kind: 'party',
          date: isoDate,
          time,
          venueName: venue.trim(),
          address: place.address,
          placeId: place.placeId,
          latitude: place.latitude,
          longitude: place.longitude,
        }).catch(() => {});
      }
      router.replace({ pathname: '/plantilla', params: { inicio: '1' } });
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : 'Algo salió mal. Intentá de nuevo en unos minutos.');
      setLoading(false);
    }
  }

  // "Más tarde": el Inicio muestra una tarjeta para retomar, en lugar de traerlos acá.
  function later() {
    if (user) {
      postponeFirstSteps(user.id);
    }
    router.replace('/');
  }

  return {
    step,
    question,
    firstName,
    names,
    setNames,
    date,
    setDate: (value: string) => setDate(formatDateInput(value)),
    venue,
    setVenue: changeVenue,
    time,
    setTime: (value: string) => setTime(formatTimeInput(value)),
    suggestions: places.suggestions,
    searching: places.searching,
    selectedPlace: places.place,
    selectPlace,
    fieldError,
    formError,
    loading,
    next,
    back,
    later,
  };
}

// Si el Inicio tiene que llevar a los primeros pasos cuando todavía no hay casamiento.
export function useShouldStartFirstSteps() {
  const { user } = useAuth();
  return !user || !hasPostponedFirstSteps(user.id);
}
