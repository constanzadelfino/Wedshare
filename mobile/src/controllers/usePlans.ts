import { useEffect, useState } from 'react';

import { PlanId, PlansInfo } from '../models/Plan';
import { ApiError } from '../services/apiClient';
import { getPlans, payPlan } from '../services/paymentService';

function errorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

// Lógica de la pantalla de paquetes: cargarlos, elegir uno y pagarlo con Mercado Pago.
export function usePlans() {
  const [info, setInfo] = useState<PlansInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [selected, setSelected] = useState<PlanId>('basic');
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
    if (!info) {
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

// Preselecciona el primer paquete que se puede elegir.
function firstAvailable(info: PlansInfo): PlanId {
  return info.plans.find((plan) => plan.priceToPay !== null)?.id ?? info.current ?? 'basic';
}
