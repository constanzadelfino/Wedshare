import { Request, Response } from 'express';

import { isUuid } from '../lib/uuid';
import { validateGuestGroupInput, validateGuestGroupUpdate } from '../models/guest';
import { getOwnerEventId } from '../services/eventService';
import * as guestService from '../services/guestService';

const NO_EVENT = { error: 'Primero creá tu evento.' };
const NOT_FOUND = { error: 'No encontramos ese grupo.' };

type IdParams = { id: string };

// Busca el evento del usuario. Si no tiene, responde 404 y devuelve null.
async function requireEventId(res: Response) {
  const eventId = await getOwnerEventId(res.locals.userId);
  if (!eventId) {
    res.status(404).json(NO_EVENT);
  }
  return eventId;
}

// GET /guest-groups
export async function list(_req: Request, res: Response) {
  const eventId = await requireEventId(res);
  if (eventId) {
    res.json(await guestService.listGuestGroups(eventId));
  }
}

// POST /guest-groups
export async function create(req: Request, res: Response) {
  const result = validateGuestGroupInput(req.body);
  if (result.error !== undefined) {
    res.status(400).json({ error: result.error });
    return;
  }
  const eventId = await requireEventId(res);
  if (eventId) {
    await withLimit(res, async () => {
      res.status(201).json(await guestService.createGuestGroup(eventId, result.data));
    });
  }
}

// Si se pasa del máximo del paquete, responde 402 con code "plan_limit" para que la app
// ofrezca pasar a Wedshare Plus.
async function withLimit(res: Response, action: () => Promise<void>) {
  try {
    await action();
  } catch (error) {
    if (error instanceof guestService.GuestLimitError) {
      res.status(402).json({ error: error.message, code: 'plan_limit' });
      return;
    }
    throw error;
  }
}

// PATCH /guest-groups/:id
export async function update(req: Request<IdParams>, res: Response) {
  const result = validateGuestGroupUpdate(req.body);
  if (result.error !== undefined) {
    res.status(400).json({ error: result.error });
    return;
  }
  const eventId = await requireEventId(res);
  if (!eventId) {
    return;
  }
  await withLimit(res, async () => {
    const group = isUuid(req.params.id)
      ? await guestService.updateGuestGroup(eventId, req.params.id, result.data)
      : null;
    if (!group) {
      res.status(404).json(NOT_FOUND);
      return;
    }
    res.json(group);
  });
}

// DELETE /guest-groups/:id
export async function remove(req: Request<IdParams>, res: Response) {
  const eventId = await requireEventId(res);
  if (!eventId) {
    return;
  }
  const deleted =
    isUuid(req.params.id) &&
    (await guestService.deleteGuestGroup(eventId, req.params.id));
  if (!deleted) {
    res.status(404).json(NOT_FOUND);
    return;
  }
  res.status(204).end();
}
