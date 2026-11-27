// Paquetes de Wedshare. Los novios arman todo gratis y pagan una sola vez para enviar los links.
// Los precios están solo acá: la app los pide a la API.

export const PLAN_IDS = ['basic', 'plus'] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export type PlanInfo = {
  id: PlanId;
  name: string;
  // Precio completo, en pesos.
  price: number;
  // Máximo de personas invitadas, o null si no tiene límite.
  maxGuests: number | null;
};

export const PLANS: Record<PlanId, PlanInfo> = {
  basic: { id: 'basic', name: 'Wedshare', price: 45000, maxGuests: 150 },
  plus: { id: 'plus', name: 'Wedshare Plus', price: 65000, maxGuests: null },
};

// Sin pagar tienen el gratis: todo funciona, links incluidos, hasta esta cantidad de personas.
export const FREE_MAX_GUESTS = 30;

// Máximo de personas según el paquete (null: sin límite). Sin paquete, el del gratis.
export function maxGuestsFor(plan: PlanId | null): number | null {
  return plan ? PLANS[plan].maxGuests : FREE_MAX_GUESTS;
}

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === 'string' && (PLAN_IDS as readonly string[]).includes(value);
}

// Lo que hay que pagar para pasar de un paquete a otro. Null si no se puede
// (ya lo tienen, o es bajar de Plus a Wedshare).
export function priceToReach(current: PlanId | null, target: PlanId): number | null {
  if (current === null) {
    return PLANS[target].price;
  }
  if (current === 'basic' && target === 'plus') {
    return PLANS.plus.price - PLANS.basic.price;
  }
  return null;
}

// Lo que ve la app en la pantalla de paquetes.
export type PlansData = {
  current: PlanId | null;
  guestCount: number;
  // Máximo de personas del gratis.
  freeMaxGuests: number;
  plans: (PlanInfo & { priceToPay: number | null })[];
};

export const PLAN_LIMIT_ERROR = (plan: PlanId | null, max: number) =>
  plan
    ? `Tu paquete es para hasta ${max} personas. Para sumar más, pasá a Wedshare Plus.`
    : `Con el gratis podés invitar hasta ${max} personas. Para sumar más, elegí un paquete.`;
