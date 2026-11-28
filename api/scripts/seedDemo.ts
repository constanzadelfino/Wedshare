// Arma la cuenta del video demo: un casamiento "Ana y Bruno" como el de la landing, con datos que parecen reales,
// pero con dueño real (se entra desde la app) e invitados cargados, algunos ya confirmados.
// Se puede correr de nuevo para dejarlo como al principio (por ejemplo, después de grabar).
// Uso: npm run seed:demo  (la primera vez crea la cuenta e imprime la contraseña).
import 'dotenv/config';

import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { prisma } from '../src/lib/prisma';
import { COVER_PHOTOS_BUCKET, ensureCoverPhotosBucket, getStorageClient } from '../src/lib/storage';

const DEMO_EMAIL = 'wedshare.team+demo@gmail.com';
const PHOTOS_DIR = join(import.meta.dirname, 'example-photos');

type Status = 'pending' | 'confirmed' | 'declined';
type DemoGroup = {
  name: string;
  guests: [string, Status, string?][];
  message?: string;
};

// La Familia Gómez queda sin responder: es la que confirma en el video.
const GROUPS: DemoGroup[] = [
  { name: 'Familia Gómez', guests: [['Laura', 'pending'], ['Diego', 'pending'], ['Martina', 'pending']] },
  {
    name: 'Familia Pérez',
    guests: [['Carlos', 'confirmed'], ['Silvia', 'confirmed'], ['Julián', 'confirmed'], ['Abril', 'declined']],
    message: '¡Qué alegría! Abril está de viaje, pero los demás no nos lo perdemos.',
  },
  {
    name: 'Familia López',
    guests: [['Marcelo', 'confirmed'], ['Andrea', 'confirmed', 'Vegetariana'], ['Tomás', 'confirmed'], ['Valentina', 'confirmed']],
    message: 'Ahí estaremos, los queremos mucho.',
  },
  { name: 'Familia Rodríguez', guests: [['Jorge', 'confirmed'], ['Mónica', 'confirmed'], ['Franco', 'confirmed']] },
  { name: 'Familia Fernández', guests: [['Gustavo', 'pending'], ['Patricia', 'pending']] },
  {
    name: 'Familia Martínez',
    guests: [['Raúl', 'declined'], ['Norma', 'declined']],
    message: 'Nos da mucha pena no poder ir. Les deseamos lo mejor.',
  },
  { name: 'Familia Sosa', guests: [['Hernán', 'pending'], ['Carolina', 'pending'], ['Bautista', 'pending']] },
  {
    name: 'Familia Álvarez',
    guests: [['Ricardo', 'confirmed'], ['Graciela', 'confirmed', 'Sin TACC'], ['Lucas', 'confirmed'], ['Camila', 'confirmed']],
  },
  { name: 'Lucía Herrera', guests: [['Lucía Herrera', 'confirmed', 'Sin TACC']], message: '¡No veo la hora!' },
  { name: 'Martín Díaz', guests: [['Martín Díaz', 'pending']] },
  { name: 'Sofía Romero', guests: [['Sofía Romero', 'confirmed']] },
  {
    name: 'Familia Benítez',
    guests: [['Alejandro', 'confirmed'], ['Mariana', 'confirmed'], ['Joaquín', 'confirmed'], ['Emma', 'confirmed']],
    message: '¡Felicitaciones! Ya estamos practicando los pasos de baile.',
  },
  { name: 'Familia Torres', guests: [['Sergio', 'confirmed'], ['Claudia', 'confirmed', 'Vegana']] },
  { name: 'Familia Ruiz', guests: [['Fernando', 'pending'], ['Liliana', 'pending'], ['Agustín', 'pending'], ['Pilar', 'pending']] },
  { name: 'Familia Acosta', guests: [['Daniel', 'confirmed'], ['Verónica', 'confirmed'], ['Nicolás', 'declined']] },
  { name: 'Familia Medina', guests: [['Pablo', 'confirmed'], ['Romina', 'confirmed'], ['Benjamín', 'confirmed'], ['Olivia', 'confirmed'], ['Mateo', 'confirmed']] },
  { name: 'Familia Castro', guests: [['Eduardo', 'pending'], ['Susana', 'pending']] },
  { name: 'Familia Ortiz', guests: [['Gabriel', 'confirmed'], ['Natalia', 'confirmed', 'Sin lactosa'], ['Delfina', 'confirmed']], message: 'Los queremos mucho, ¡qué lindo momento!' },
  { name: 'Familia Navarro', guests: [['Héctor', 'declined'], ['Alicia', 'declined']], message: 'Estaremos de viaje, pero los vamos a extrañar. ¡Que sea una fiesta hermosa!' },
  { name: 'Familia Ríos', guests: [['Ignacio', 'confirmed'], ['Florencia', 'confirmed']] },
  { name: 'Familia Molina', guests: [['Rubén', 'pending'], ['Marta', 'pending'], ['Santiago', 'pending']] },
  { name: 'Familia Giménez', guests: [['Leandro', 'confirmed'], ['Paula', 'confirmed'], ['Juana', 'confirmed']] },
  { name: 'Camila Vega', guests: [['Camila Vega', 'confirmed', 'Vegetariana']], message: '¡Allá voy!' },
  { name: 'Federico Luna', guests: [['Federico Luna', 'pending']] },
  { name: 'Julieta Morales', guests: [['Julieta Morales', 'confirmed']] },
  { name: 'Valentín Suárez', guests: [['Valentín Suárez', 'declined']] },
  { name: 'Agustina Rojas', guests: [['Agustina Rojas', 'confirmed']] },
];

function day(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

function newToken() {
  return randomBytes(16).toString('base64url');
}

async function findOrCreateUser() {
  const storage = getStorageClient();
  if (!storage) {
    throw new Error('Falta SUPABASE_SECRET_KEY en api/.env');
  }
  for (let page = 1; ; page++) {
    const { data, error } = await storage.auth.admin.listUsers({ page, perPage: 200 });
    if (error) {
      throw error;
    }
    const found = data.users.find((user) => user.email === DEMO_EMAIL);
    if (found) {
      return { id: found.id, password: null };
    }
    if (data.users.length < 200) {
      break;
    }
  }
  const password = `Demo-${randomBytes(6).toString('base64url')}`;
  const { data, error } = await storage.auth.admin.createUser({
    email: DEMO_EMAIL,
    password,
    email_confirm: true,
    user_metadata: { display_name: 'Ana' },
  });
  if (error) {
    throw error;
  }
  return { id: data.user.id, password };
}

async function uploadPhoto(eventId: string, file: string) {
  const storage = getStorageClient()!;
  await ensureCoverPhotosBucket(storage);
  const path = `${eventId}/demo/${file}`;
  const { error } = await storage.storage
    .from(COVER_PHOTOS_BUCKET)
    .upload(path, readFileSync(join(PHOTOS_DIR, file)), { contentType: 'image/jpeg', upsert: true });
  if (error) {
    throw error;
  }
  return path;
}

async function main() {
  const user = await findOrCreateUser();

  // Se borra y se vuelve a crear, así queda siempre igual.
  await prisma.event.deleteMany({ where: { ownerId: user.id } });
  const event = await prisma.event.create({
    data: {
      ownerId: user.id,
      name: 'Ana y Bruno',
      coupleNames: 'Ana y Bruno',
      date: day('2027-03-20'),
      venue: 'Palacio Sans Souci',
      playlistEnabled: true,
      spotifyPlaylistUrl: 'https://open.spotify.com/playlist/0I0Jm0IgmBgo5tKCmmL2BT?si=53ea9582415c4aa9&pt=57b220df7f06337cbc24aa1db4ca9f59',
      giftsEnabled: true,
      // Ana y Bruno eligieron Gold (hasta 150 personas).
      plan: 'basic',
      paidAt: new Date(),
      welcomeMessage:
        'Después de muchos años juntos, decidimos casarnos. Nos encantaría que nos acompañes en este día tan especial para nosotros.',
      rsvpDeadline: day('2027-02-20'),
      dressCode: 'Elegante sport',
      storyTitle: 'Cómo empezó todo',
      storyText:
        'Nos conocimos en la facultad, en una clase a la que ninguno de los dos quería ir. Desde ese día no dejamos de elegirnos.',
      closingPhrase: 'Te esperamos para celebrar juntos.',
      giftAlias: 'ana.bruno.wedshare',
      giftHolder: 'Ana Fernández',
      giftBank: 'Banco Nación',
      giftMailbox: true,
      items: {
        create: [
          {
            kind: 'civil',
            date: day('2027-03-18'),
            time: '11:00',
            venueName: 'Registro Civil San Isidro',
            address: 'Moreno 305, B1642 San Isidro, Provincia de Buenos Aires',
            placeId: 'ChIJu9hj3DawvJURfYHQJGtdkKU',
            latitude: -34.4725544,
            longitude: -58.516686,
          },
          {
            kind: 'ceremony',
            date: day('2027-03-20'),
            time: '17:30',
            venueName: 'Catedral de San Isidro',
            address: 'Av. del Libertador 16200, B1642 San Isidro, Provincia de Buenos Aires',
            placeId: 'ChIJ4bmrJzOwvJURRsgiXV9QjkE',
            latitude: -34.4671456,
            longitude: -58.5091162,
          },
          {
            kind: 'party',
            date: day('2027-03-20'),
            time: '20:30',
            venueName: 'Palacio Sans Souci',
            address: 'Paz 705, B1644 Victoria, Provincia de Buenos Aires',
            placeId: 'ChIJx4OBdu2vvJURnGk1wbuFL8k',
            latitude: -34.445773,
            longitude: -58.5426716,
          },
        ],
      },
      gifts: {
        create: [
          { name: 'Luna de miel', type: 'honeymoon', method: 'transfer' },
          { name: 'Cena para dos', type: 'experience', method: 'transfer', price: 80000 },
          // Llevan a la página de Mercado Pago, no a un pago real.
          { name: 'Escapada de fin de semana', type: 'experience', method: 'payment', price: 150000, url: 'https://www.mercadopago.com.ar/' },
          { name: 'Juego de sábanas', type: 'home', method: 'product', price: 60000, url: 'https://www.mercadopago.com.ar/' },
          { name: 'Cafetera', type: 'home', method: 'product', price: 95000, url: 'https://www.mercadopago.com.ar/', given: true },
          { name: 'Ahorro para la casa', type: 'savings', method: 'transfer' },
          { name: 'Clase de cocina para dos', type: 'experience', method: 'payment', price: 70000, url: 'https://www.mercadopago.com.ar/' },
          { name: 'Lo que quieras regalarnos', type: 'other', method: 'transfer' },
        ],
      },
    },
  });

  // De a uno, así quedan en este orden en la lista.
  const links: string[] = [];
  for (const group of GROUPS) {
    const answered = group.guests.some(([, status]) => status !== 'pending');
    const anyoneConfirmed = group.guests.some(([, status]) => status === 'confirmed');
    const created = await prisma.guestGroup.create({
      data: {
        eventId: event.id,
        name: group.name,
        inviteToken: newToken(),
        entryCode: anyoneConfirmed ? newToken() : null,
        guests: {
          create: group.guests.map(([name, status, dietary]) => ({ name, status, dietary: dietary ?? null })),
        },
        rsvp: answered ? { create: { message: group.message ?? null } } : undefined,
      },
    });
    links.push(`${group.name}: /invitacion/${created.inviteToken}`);
  }

  const [cover1, cover2, cover3, album1, album2] = await Promise.all(
    ['pareja.jpg', 'pareja-atardecer.jpg', 'pareja-campo.jpg', 'ramo.jpg', 'ceremonia.jpg'].map(
      (file) => uploadPhoto(event.id, file),
    ),
  );
  await prisma.event.update({
    where: { id: event.id },
    data: { coverPhotos: [cover1, cover2, cover3], storyPhoto: cover1, albumPhotos: [album1, album2, cover2, cover3] },
  });

  console.log(`Cuenta: ${DEMO_EMAIL}`);
  console.log(user.password ? `Contraseña (anotala, no se vuelve a mostrar): ${user.password}` : 'La cuenta ya existía: la contraseña no cambió.');
  console.log(links.join('\n'));
}

main().finally(() => prisma.$disconnect());
