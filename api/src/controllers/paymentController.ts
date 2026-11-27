import { Request, Response } from 'express';

import { isPlanId } from '../models/plan';
import { getOwnerEventId } from '../services/eventService';
import * as paymentService from '../services/paymentService';

const NO_EVENT = { error: 'Primero creá tu evento.' };

async function requireEventId(res: Response) {
  const eventId = await getOwnerEventId(res.locals.userId);
  if (!eventId) {
    res.status(404).json(NO_EVENT);
  }
  return eventId;
}

async function withPaymentErrors(res: Response, action: () => Promise<void>) {
  try {
    await action();
  } catch (error) {
    if (error instanceof paymentService.PaymentError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    throw error;
  }
}

// GET /payments/plans: paquetes, precios y el paquete actual.
export async function plans(_req: Request, res: Response) {
  const eventId = await requireEventId(res);
  if (eventId) {
    res.json(await paymentService.getPlans(eventId));
  }
}

// POST /payments/checkout { plan }: devuelve la dirección de Mercado Pago para pagar.
export async function checkout(req: Request, res: Response) {
  const plan = req.body?.plan;
  if (!isPlanId(plan)) {
    res.status(400).json({ error: 'Elegí un paquete.' });
    return;
  }
  const eventId = await requireEventId(res);
  if (eventId) {
    await withPaymentErrors(res, async () => {
      res.json(await paymentService.createCheckout(eventId, plan));
    });
  }
}

// POST /payments/sync: revisa en Mercado Pago si ya se aprobó el pago.
export async function sync(_req: Request, res: Response) {
  const eventId = await requireEventId(res);
  if (eventId) {
    await withPaymentErrors(res, async () => {
      res.json(await paymentService.syncPayments(eventId));
    });
  }
}

// POST /payments/webhook: aviso de Mercado Pago. No tiene sesión; el pago se consulta
// directamente a Mercado Pago, así que un aviso falso no activa nada.
export async function webhook(req: Request, res: Response) {
  const type = req.query.type ?? req.query.topic ?? req.body?.type;
  const id = req.query['data.id'] ?? req.body?.data?.id ?? req.query.id;
  res.status(200).end();
  if (type === 'payment' && (typeof id === 'string' || typeof id === 'number')) {
    paymentService.handleNotification(String(id)).catch((error) => {
      console.error('No se pudo procesar el aviso de Mercado Pago', error);
    });
  }
}
