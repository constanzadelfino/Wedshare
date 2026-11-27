import { randomBytes } from 'node:crypto';

import { Guest, GuestGroup, Rsvp } from '../../generated/prisma/client';
import { prisma } from '../lib/prisma';
import { GuestGroupData, GuestGroupInput, GuestGroupUpdate } from '../models/guest';
import { PLAN_LIMIT_ERROR, PLANS } from '../models/plan';

// Los grupos se buscan siempre a través del evento del usuario:
// cada pareja solo ve y toca a sus invitados.

function toGuestGroupData(group: GuestGroup & { guests: Guest[]; rsvp: Rsvp | null }): GuestGroupData {
  return {
    id: group.id,
    name: group.name,
    phone: group.phone,
    inviteToken: group.inviteToken,
    guests: group.guests.map((guest) => ({
      id: guest.id,
      name: guest.name,
      status: guest.status,
      dietary: guest.dietary,
    })),
    message: group.rsvp?.message ?? null,
  };
}

// Token largo y al azar para el link de la invitación (22 caracteres que se pueden usar en una URL).
function newInviteToken() {
  return randomBytes(16).toString('base64url');
}

const withGuests = { guests: { orderBy: { createdAt: 'asc' } }, rsvp: true } as const;

// El paquete Wedshare tiene un máximo de personas.
export class GuestLimitError extends Error {}

// Revisa que, con las personas de este grupo, no se pase del máximo del paquete.
// Sin paquete todavía no hay límite: se controla al elegirlo.
async function checkGuestLimit(eventId: string, groupGuests: number, groupId?: string) {
  const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId }, select: { plan: true } });
  const max = event.plan ? PLANS[event.plan].maxGuests : null;
  if (max === null) {
    return;
  }
  const others = await prisma.guest.count({
    where: { group: { eventId, ...(groupId ? { id: { not: groupId } } : {}) } },
  });
  if (others + groupGuests > max) {
    throw new GuestLimitError(PLAN_LIMIT_ERROR(max));
  }
}

export async function listGuestGroups(eventId: string) {
  const groups = await prisma.guestGroup.findMany({
    where: { eventId },
    include: withGuests,
    orderBy: { createdAt: 'asc' },
  });
  return groups.map(toGuestGroupData);
}

export async function createGuestGroup(eventId: string, input: GuestGroupInput) {
  await checkGuestLimit(eventId, input.guests.length);
  const group = await prisma.guestGroup.create({
    data: {
      eventId,
      name: input.name,
      phone: input.phone,
      inviteToken: newInviteToken(),
      guests: { create: input.guests.map((name) => ({ name })) },
    },
    include: withGuests,
  });
  return toGuestGroupData(group);
}

// Devuelve null si el grupo no existe o es de otro evento.
export async function updateGuestGroup(eventId: string, id: string, input: GuestGroupUpdate) {
  const { guests, ...groupData } = input;
  const group = await prisma.guestGroup.findFirst({ where: { id, eventId }, select: { id: true } });
  if (!group) {
    return null;
  }
  if (guests) {
    await checkGuestLimit(eventId, guests.length, id);
  }

  await prisma.$transaction(async (tx) => {
    await tx.guestGroup.update({ where: { id }, data: groupData });
    if (guests) {
      const keptIds = guests.flatMap((guest) => (guest.id ? [guest.id] : []));
      // Las personas que ya no están en la lista se quitan del grupo.
      await tx.guest.deleteMany({ where: { groupId: id, id: { notIn: keptIds } } });
      for (const guest of guests) {
        if (guest.id) {
          // Solo se renombra si la persona es de este grupo; un id ajeno no hace nada.
          await tx.guest.updateMany({ where: { id: guest.id, groupId: id }, data: { name: guest.name } });
        } else {
          await tx.guest.create({ data: { groupId: id, name: guest.name } });
        }
      }
    }
  });

  const updated = await prisma.guestGroup.findUniqueOrThrow({ where: { id }, include: withGuests });
  return toGuestGroupData(updated);
}

// Borra el grupo con sus personas. Devuelve false si no existe o es de otro evento.
export async function deleteGuestGroup(eventId: string, id: string) {
  const { count } = await prisma.guestGroup.deleteMany({ where: { id, eventId } });
  return count > 0;
}
