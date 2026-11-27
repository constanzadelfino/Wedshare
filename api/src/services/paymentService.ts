import { prisma } from '../lib/prisma';
import { FREE_MAX_GUESTS, isPlanId, PlanId, PLANS, PlansData, priceToReach } from '../models/plan';

// Cobro de los paquetes con Mercado Pago (Checkout Pro). Wedshare crea una "preferencia"
// de pago, los novios pagan en la página de Mercado Pago y después la API consulta el pago
// a Mercado Pago para confirmarlo: nunca se confía en lo que manda la app.

const MP_API = 'https://api.mercadopago.com';

export class PaymentError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function accessToken() {
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) {
    throw new PaymentError('Los pagos todavía no están configurados.', 503);
  }
  return token;
}

async function mpFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${MP_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken()}`,
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });
  if (!response.ok) {
    console.error('Mercado Pago respondió', response.status, await response.text());
    throw new PaymentError('No pudimos conectar con Mercado Pago. Intentá de nuevo en unos minutos.', 502);
  }
  return (await response.json()) as T;
}

// La referencia une el pago con el casamiento y el paquete.
function reference(eventId: string, plan: PlanId) {
  return `${eventId}:${plan}`;
}

function parseReference(value: unknown) {
  if (typeof value !== 'string') {
    return null;
  }
  const [eventId, plan] = value.split(':');
  return eventId && isPlanId(plan) ? { eventId, plan } : null;
}

export async function countGuests(eventId: string) {
  return prisma.guest.count({ where: { group: { eventId } } });
}

export async function getPlans(eventId: string): Promise<PlansData> {
  const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId }, select: { plan: true } });
  const guestCount = await countGuests(eventId);
  return {
    current: event.plan,
    guestCount,
    freeMaxGuests: FREE_MAX_GUESTS,
    plans: Object.values(PLANS).map((plan) => ({ ...plan, priceToPay: priceToReach(event.plan, plan.id) })),
  };
}

type Preference = { init_point: string; sandbox_init_point?: string };

// Crea el pago en Mercado Pago y devuelve la dirección donde pagan los novios.
export async function createCheckout(eventId: string, target: PlanId) {
  const event = await prisma.event.findUniqueOrThrow({
    where: { id: eventId },
    select: { plan: true, name: true },
  });
  const amount = priceToReach(event.plan, target);
  if (amount === null) {
    throw new PaymentError(
      event.plan === target ? 'Ya tenés este paquete.' : 'No se puede pasar a un paquete más chico.',
      409,
    );
  }
  const max = PLANS[target].maxGuests;
  const guestCount = await countGuests(eventId);
  if (max !== null && guestCount > max) {
    throw new PaymentError(
      `Tenés ${guestCount} personas cargadas y este paquete es para hasta ${max}. Elegí Gran fiesta.`,
      409,
    );
  }

  const returnUrl = process.env.PAYMENT_RETURN_URL;
  const publicApiUrl = process.env.PUBLIC_API_URL;
  const preference = await mpFetch<Preference>('/checkout/preferences', {
    method: 'POST',
    body: JSON.stringify({
      items: [
        {
          id: target,
          title: event.plan ? `Pasar a ${PLANS[target].name}` : `${PLANS[target].name}, ${event.name}`,
          quantity: 1,
          unit_price: amount,
          currency_id: 'ARS',
        },
      ],
      external_reference: reference(eventId, target),
      ...(returnUrl
        ? {
            back_urls: { success: returnUrl, failure: returnUrl, pending: returnUrl },
            ...(returnUrl.startsWith('https://') ? { auto_return: 'approved' } : {}),
          }
        : {}),
      ...(publicApiUrl ? { notification_url: `${publicApiUrl}/payments/webhook` } : {}),
    }),
  });
  // Con las credenciales de prueba se paga en el sitio de prueba de Mercado Pago.
  const testMode = accessToken().startsWith('TEST-');
  return { url: (testMode && preference.sandbox_init_point) || preference.init_point };
}

type MpPayment = {
  id: number;
  status: string;
  external_reference?: string | null;
  transaction_amount: number;
};

// Aplica un pago aprobado: activa el paquete. Si el pago ya se había aplicado, no hace nada.
async function applyPayment(payment: MpPayment) {
  const ref = parseReference(payment.external_reference);
  if (payment.status !== 'approved' || !ref) {
    return;
  }
  const mpPaymentId = String(payment.id);
  const already = await prisma.payment.findUnique({ where: { mpPaymentId } });
  if (already) {
    return;
  }
  const event = await prisma.event.findUnique({ where: { id: ref.eventId }, select: { plan: true } });
  if (!event) {
    return;
  }
  await prisma.$transaction(async (tx) => {
    await tx.payment.create({
      data: {
        eventId: ref.eventId,
        plan: ref.plan,
        amount: Math.round(payment.transaction_amount),
        mpPaymentId,
      },
    });
    // Nunca se baja de Gran fiesta a Fiesta.
    if (event.plan !== 'plus') {
      await tx.event.update({ where: { id: ref.eventId }, data: { plan: ref.plan, paidAt: new Date() } });
    }
  });
}

// Aviso de Mercado Pago (webhook). Solo trae el id: el pago se consulta a Mercado Pago.
export async function handleNotification(paymentId: string) {
  const payment = await mpFetch<MpPayment>(`/v1/payments/${encodeURIComponent(paymentId)}`);
  await applyPayment(payment);
}

// Busca en Mercado Pago los pagos aprobados del casamiento. La app lo llama al volver del pago,
// así funciona aunque el aviso de Mercado Pago todavía no haya llegado.
export async function syncPayments(eventId: string) {
  for (const plan of Object.keys(PLANS) as PlanId[]) {
    const params = new URLSearchParams({
      external_reference: reference(eventId, plan),
      status: 'approved',
    });
    const result = await mpFetch<{ results: MpPayment[] }>(`/v1/payments/search?${params}`);
    for (const payment of result.results) {
      await applyPayment(payment);
    }
  }
  return getPlans(eventId);
}
