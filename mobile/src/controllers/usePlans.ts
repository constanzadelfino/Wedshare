import { useEffect, useState } from 'react';

import { PlanId, PlansInfo } from '../models/Plan';
import { ApiError } from '../services/apiClient';
import { getPlans, payPlan } from '../services/paymentService';

function errorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

// Lo que se puede elegir en la pantalla: un paquete pago, o seguir con el gratis mientras
// no pagaron.
export type PlanChoice = PlanId | 'free';

// Lógica de la pantalla de paquetes: cargarlos, elegir uno y pagarlo con Mercado Pago.
export function usePlans() {
  const [info, setInfo] = useState<PlansInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [selected, setSelected] = useState<PlanChoice>('free');
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string>();
  // Se muestra cuando el pago queda aprobado mientras la pantalla está abierta.
  const [justPaid, setJustPaid] = useState(false);

  useEffect(() => {
    getPlans()
      .then((data) => {
        setInfo(data);
        setSelected(firstAvailable(data));
      })
      .catch((error) => setLoadError(errorMessage(error, 'No pudimos cargar los paquetes.')))
      .finally(() => setLoading(false));
  }, []);

  async function handlePay() {
    if (!info || selected === 'free') {
      return;
    }
    setPayError(undefined);
    setPaying(true);
    try {
      const before = info.current;
      const updated = await payPlan(selected);
      setInfo(updated);
      if (updated.current !== before) {
        setJustPaid(true);
      } else {
        setPayError('Todavía no vemos el pago. Si ya pagaste, puede tardar unos minutos en acreditarse.');
      }
    } catch (error) {
      setPayError(errorMessage(error, 'No pudimos abrir Mercado Pago. Intentá de nuevo.'));
    } finally {
      setPaying(false);
    }
  }

  const selectedPlan = info?.plans.find((plan) => plan.id === selected) ?? null;
  // El paquete Wedshare no alcanza si ya cargaron más personas que su máximo.
  const tooManyGuests =
    !!info && !!selectedPlan?.maxGuests && info.guestCount > selectedPlan.maxGuests;

  return {
    loading,
    loadError,
    info,
    selected,
    setSelected,
    selectedPlan,
    tooManyGuests,
    canPay: !!selectedPlan && selectedPlan.priceToPay !== null && !tooManyGuests,
    paying,
    payError,
    justPaid,
    handlePay,
  };
}

// Sin pagar viene elegido el gratis, que es el que tienen. Con un paquete, el primero que
// todavía se puede elegir (pasar a Plus).
function firstAvailable(info: PlansInfo): PlanChoice {
  if (info.current === null) {
    return 'free';
  }
  return info.plans.find((plan) => plan.priceToPay !== null)?.id ?? info.current;
}
