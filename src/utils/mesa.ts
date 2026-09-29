// Mesas del GM sobre Firebase Realtime Database.
// - Solo el GM crea mesas (código XXXX-XXXX) y las comparte.
// - Los personajes que los jugadores publican se ven en vivo y se pueden
//   importar a este dispositivo con "Actualizar" (reemplazo completo).
// - Seguridad: Firebase Anonymous Auth + reglas auth != null.
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FirebaseApp } from 'firebase/app';
import { Character } from '../types/character';
import { isCharacter, withDefaults } from '../storage/characters';

const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyD4aMVdyGiUKGBbx80VDRb-024_3eN2y74',
  authDomain: 'destino-dragon.firebaseapp.com',
  databaseURL:
    'https://destino-dragon-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'destino-dragon',
  storageBucket: 'destino-dragon.firebasestorage.app',
  messagingSenderId: '761745609507',
  appId: '1:761745609507:web:a6dce9b731c4114843b296',
};

const MESAS_KEY = '@destino_dragon_gm/mesas';
const IMPORT_KEY = '@destino_dragon_gm/mesas_import';

// Sin 0/O/1/I/L para evitar confusiones al leerlo en voz alta.
const CODIGO_ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function normalizarCodigo(raw: string): string | null {
  const limpio = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return /^[A-Z0-9]{8}$/.test(limpio)
    ? `${limpio.slice(0, 4)}-${limpio.slice(4)}`
    : null;
}

export function generarCodigoMesa(): string {
  let out = '';
  for (let i = 0; i < 8; i++) {
    out += CODIGO_ALFABETO[Math.floor(Math.random() * CODIGO_ALFABETO.length)];
    if (i === 3) out += '-';
  }
  return out;
}

// --- Firebase (inicialización perezosa) ---

let appCache: FirebaseApp | null = null;
let appIniciando: Promise<FirebaseApp> | null = null;

async function ensureFirebase(): Promise<FirebaseApp> {
  if (appCache) return appCache;
  if (appIniciando) return appIniciando;
  appIniciando = (async () => {
    const { initializeApp, getApps } = await import('firebase/app');
    const app = getApps().length
      ? getApps()[0]
      : initializeApp(FIREBASE_CONFIG);
    try {
      const authMod = await import('firebase/auth');
      const AsyncStorageMod = await import(
        '@react-native-async-storage/async-storage'
      );
      const rnPersist = (
        authMod as unknown as {
          getReactNativePersistence?: (storage: unknown) => unknown;
        }
      ).getReactNativePersistence;
      const { initializeAuth, signInAnonymously } = authMod;
      const auth = rnPersist
        ? initializeAuth(app, {
            persistence: rnPersist(AsyncStorageMod.default) as never,
          })
        : initializeAuth(app);
      await signInAnonymously(auth);
    } catch {
      // Sin anon auth se intenta igual (reglas de fase 1).
    }
    appCache = app;
    return app;
  })();
  return appIniciando;
}

async function withDatabase<T>(
  fn: (
    dbMod: typeof import('firebase/database'),
    app: FirebaseApp
  ) => Promise<T>
): Promise<T> {
  const app = await ensureFirebase();
  const dbMod = await import('firebase/database');
  return fn(dbMod, app);
}

const dbRef = (
  dbMod: typeof import('firebase/database'),
  app: FirebaseApp,
  path: string
) => dbMod.ref(dbMod.getDatabase(app), path);

// --- Mesas locales del GM ---

export async function getMesas(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(MESAS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

async function saveMesas(codigos: string[]): Promise<void> {
  await AsyncStorage.setItem(MESAS_KEY, JSON.stringify(codigos));
}

// Crea la mesa en la RTDB (verifica colisión) y la registra localmente.
export async function crearMesa(): Promise<string> {
  return withDatabase(async (dbMod, app) => {
    for (let intento = 0; intento < 5; intento++) {
      const codigo = generarCodigoMesa();
      const infoRef = dbRef(dbMod, app, `mesas/${codigo}/info`);
      const snap = await dbMod.get(infoRef);
      if (snap.exists()) continue;
      await dbMod.set(infoRef, { creada: Date.now() });
      const mesas = await getMesas();
      if (!mesas.includes(codigo)) {
        await saveMesas([...mesas, codigo]);
      }
      return codigo;
    }
    throw new Error('No se pudo generar un código libre. Probá de nuevo.');
  });
}

// Borra la mesa localmente (y su contenido en la RTDB).
export async function borrarMesa(codigo: string): Promise<void> {
  const mesas = await getMesas();
  await saveMesas(mesas.filter((m) => m !== codigo));
  await withDatabase(async (dbMod, app) => {
    await dbMod.remove(dbRef(dbMod, app, `mesas/${codigo}`));
  });
}

// --- Personajes de la mesa ---

export interface PersonajesSnapshot {
  [characterId: string]: Record<string, unknown> & { publicada?: number };
}

export async function suscribirPersonajes(
  codigo: string,
  cb: (personajes: PersonajesSnapshot) => void
): Promise<() => void> {
  return withDatabase(async (dbMod, app) =>
    dbMod.onValue(
      dbRef(dbMod, app, `mesas/${codigo}/personajes`),
      (snap) => cb((snap.val() ?? {}) as PersonajesSnapshot)
    )
  );
}

// Convierte un nodo crudo de la RTDB en Character validado (o null).
export function personajeDesdeSnapshot(
  id: string,
  raw: Record<string, unknown> | undefined
): Character | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = { ...raw, id };
  return isCharacter(candidate) ? withDefaults(candidate) : null;
}

// --- Importación local ("Actualizar") ---

export async function guardarPersonajeImportado(
  character: Character
): Promise<void> {
  const { saveCharacter } = await import('../storage/characters');
  // El jugador manda: reemplazo completo. Nunca publica desde el GM.
  await saveCharacter({ ...character, publicarEnMesa: false });
  const mapa = JSON.parse((await AsyncStorage.getItem(IMPORT_KEY)) ?? '{}');
  mapa[character.id] = Date.now();
  await AsyncStorage.setItem(IMPORT_KEY, JSON.stringify(mapa));
}

export async function getUltimaImportacion(charId: string): Promise<number | null> {
  const mapa = JSON.parse((await AsyncStorage.getItem(IMPORT_KEY)) ?? '{}');
  const value = mapa[charId];
  return typeof value === 'number' ? value : null;
}
