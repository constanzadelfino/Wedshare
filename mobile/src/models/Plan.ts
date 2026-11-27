// Paquetes de Wedshare: los novios arman todo gratis y pagan una sola vez para enviar los
// links. Los precios vienen de la API.
export type PlanId = 'basic' | 'plus';

export type Plan = {
  id: PlanId;
  name: string;
  // Precio completo, en pesos.
  price: number;
  // Máximo de personas, o null si no tiene límite.
  maxGuests: number | null;
  // Lo que falta pagar para tenerlo (la diferencia si ya tienen Wedshare), o null si no se
  // puede elegir (ya lo tienen, o es más chico que el actual).
  priceToPay: number | null;
};

export type PlansInfo = {
  current: PlanId | null;
  // Personas cargadas en Invitados.
  guestCount: number;
  // Máximo de personas del gratis.
  freeMaxGuests: number;
  plans: Plan[];
};

// Personas que entran en el gratis. Es el mismo número que FREE_MAX_GUESTS de la API; se
// usa solo para saber cuándo avisar en Invitados.
export const FREE_MAX_GUESTS = 30;

// Nombre del paquete que tienen, para mostrarlo en la app. Sin pagar tienen el gratis.
export function planName(plan: PlanId | null) {
  return plan === 'plus' ? 'Wedshare Plus' : plan === 'basic' ? 'Wedshare' : 'Gratis';
}

// "$35.000"
export function formatPesos(amount: number) {
  return `$${amount.toLocaleString('es-AR')}`;
}

export function planLimitText(plan: Plan) {
  return plan.maxGuests === null ? 'Sin límite de personas' : `Hasta ${plan.maxGuests} personas`;
}
