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
const NOMBRES_KEY = '@destino_dragon_gm/mesas_nombres';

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
  const nombres = await getNombresMesas();
  if (codigo in nombres) {
    delete nombres[codigo];
    await AsyncStorage.setItem(NOMBRES_KEY, JSON.stringify(nombres));
  }
  await withDatabase(async (dbMod, app) => {
    await dbMod.remove(dbRef(dbMod, app, `mesas/${codigo}`));
  });
}

// --- Nombres de las mesas (los pone el GM; los lee combat) ---

// Mapa local codigo → nombre (copia de conveniencia de la RTDB).
export async function getNombresMesas(): Promise<Record<string, string>> {
  try {
    const raw = await AsyncStorage.getItem(NOMBRES_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'string' && value.trim()) out[key] = value;
    }
    return out;
  } catch {
    return {};
  }
}

export async function getNombreMesa(codigo: string): Promise<string | null> {
  const nombres = await getNombresMesas();
  const nombre = nombres[codigo];
  return typeof nombre === 'string' && nombre.trim() ? nombre : null;
}

// Guarda el nombre en la RTDB (mesas/{codigo}/info) y en el mapa local.
// Usa update para no pisar creada/actualizada del nodo info.
export async function nombrarMesa(
  codigo: string,
  nombre: string
): Promise<void> {
  const nombreLimpio = nombre.trim();
  if (nombreLimpio.length < 1 || nombreLimpio.length > 40) {
    throw new Error('El nombre de la mesa debe tener entre 1 y 40 caracteres.');
  }
  await withDatabase(async (dbMod, app) => {
    await dbMod.update(dbRef(dbMod, app, `mesas/${codigo}/info`), {
      nombre: nombreLimpio,
    });
  });
  const nombres = await getNombresMesas();
  nombres[codigo] = nombreLimpio;
  await AsyncStorage.setItem(NOMBRES_KEY, JSON.stringify(nombres));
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

// --- XP otorgada a toda la mesa ---

// Suma `cantidad` al total acumulado de la mesa (transaction: nunca pisa una
// escritura concurrente). Nodo: mesas/{codigo}/xpOtorgada = { total, actualizada }.
// Primer otorgamiento: `cur` es null y arranca en 0. Resuelve con el total
// resultante; si la transacción falla o se aborta, rechaza con el error.
export async function otorgarXpMesa(
  codigo: string,
  cantidad: number
): Promise<number> {
  return withDatabase(async (dbMod, app) => {
    const result = await dbMod.runTransaction(
      dbRef(dbMod, app, `mesas/${codigo}/xpOtorgada`),
      (cur) => ({
        total: (cur?.total ?? 0) + cantidad,
        actualizada: Date.now(),
      })
    );
    if (!result.committed) {
      throw new Error('No se pudo otorgar la XP: transacción abortada.');
    }
    const val = result.snapshot.val() as { total?: number } | null;
    return val?.total ?? 0;
  });
}

// Total acumulado en vivo (null = la mesa todavía no tiene XP otorgada).
// Devuelve la función de desuscripción; el GM solo lee, nunca reconcilia.
export function suscribirXpMesa(
  codigo: string,
  cb: (total: number | null) => void
): () => void {
  let desuscribir: () => void = () => {};
  let activo = true;
  void withDatabase(async (dbMod, app) => {
    const unsub = dbMod.onValue(
      dbRef(dbMod, app, `mesas/${codigo}/xpOtorgada/total`),
      (snap) => cb((snap.val() ?? null) as number | null)
    );
    if (activo) desuscribir = unsub;
    else unsub();
  });
  return () => {
    activo = false;
    desuscribir();
  };
}
