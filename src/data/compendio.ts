// Compromiso de referencia generado desde el Google Sheet del sistema
// (pestañas Marciales, Místicas, Especiales y Pasivas — columnas Nombre y Descripción).

export interface CompendioEntry {
  name: string;
  description: string;
}

export const MANIOBRAS_MARCIALES: CompendioEntry[] = [
  {
    "name": "Aturdidor",
    "description": "El objetivo pierde su turno si no supera una tirada de dificultad 15+5 x nivel de Resistencia Física"
  },
  {
    "name": "Carga",
    "description": "+1 de daño x nivel, el objetivo debe estar a 2 casillas de distancia. Completa el movimiento total en linea recta y afecta a todos los enemigos atravesados."
  },
  {
    "name": "Desarmar",
    "description": "Desarna al rival si no supera una tirada de Fuerza dificultad 15+5 x nivel. Esta técnica no hace daño."
  },
  {
    "name": "Torbellino",
    "description": "Golpea a más de un enemigo dentro del alcance, sin movimiento entre los golpes. A nivel 1, 1 objetivo adicional. A nivel 2, 2 objetivos adicionales. A nivel 3, 5 objetivos adicionales."
  },
  {
    "name": "Golpes Sangrantes",
    "description": "Heridas sangrantes que causan 5 x nivel de daño por turno que se suman al primer golpe de cada turno, en caso de no recibir golpes, se suman como heridas superficiales al final del turno"
  },
  {
    "name": "Juego de pies",
    "description": "+5 x nivel a la dificultad de ser golpeado durante un turno"
  },
  {
    "name": "Mantener a raya",
    "description": "Protege las casillas que estén al alcance de su arma. Si el enemigo entra en el área frena su movimiento y recibe un ataque con +1 x nivel al daño. Además, debe superar una tirada de Fuerza a difiultad 15+5 x nivel o será repelido 1 casilla x nivel"
  },
  {
    "name": "Perforante",
    "description": "Crea un área de -1 x nivel de bono de Armadura. Acertar a ese punto débil requiere un aumento de +10 al ataque."
  },
  {
    "name": "Ráfaga",
    "description": "Divide la reserva de ataques en 1 ataque adicional x nivel. Cada ataque exitoso aumenta 1k0 la tirada del siguiente ataque. Si falla, pierde los dados acumulados y suma +5 a la dificultad para golpear"
  },
  {
    "name": "Romper Defensa",
    "description": "Reduce la Defensa Pasiva del oponente en 5 x nivel. No causa daño"
  },
  {
    "name": "Ataque Furtivo",
    "description": "El objetivo debe estar desprevenido. +1 x nivel al bono de daño"
  },
  {
    "name": "Precisión",
    "description": "+5 x Nivel a la tirada de ataque."
  }
];

export const MANIOBRAS_MISTICAS: CompendioEntry[] = [
  {
    "name": "Distorsión Espectral",
    "description": "+5 x nivel a la defensa pasiva"
  },
  {
    "name": "Erosión Mística",
    "description": "-1 x nivel al bono de Resistencia Espiritual"
  },
  {
    "name": "Impacto Arcano",
    "description": "+1 x nivel al bono de daño"
  },
  {
    "name": "Paso Elemental",
    "description": "Teleport a 2 casillas x nivel, atraviesa obstáculos"
  },
  {
    "name": "Repulsión Arcana",
    "description": "Empuja 2 casillas x nivel a dificultad 15+5 x nivel"
  },
  {
    "name": "Trazado Perfecto",
    "description": "+5 x nivel a la tirada de canalización mágica"
  }
];

export const ESPECIALES: CompendioEntry[] = [
  {
    "name": "Anticipar",
    "description": "Permite interrumpir acción a alguien de mayor iniciativa."
  },
  {
    "name": "Arengar",
    "description": "+1 al Daño o a Resistencia y +1k0 a Coraje a los aliados x nivel. Rango 4 casilleros x nivel"
  },
  {
    "name": "Atraer",
    "description": "Atrae al objetivo desde Distancia Corta hasta 1 casillero adyacente al lanzador si no supera una tirada de Resistencia Física a dificultad 15 + 5*nivel"
  },
  {
    "name": "Aura",
    "description": "Comparte los beneficios de una pasiva con sus aliados. Rango 4 casilleros x nivel"
  },
  {
    "name": "Drenar vida",
    "description": "Recupera HP igual al daño físico realizado, máximo = a nivel de habilidad"
  },
  {
    "name": "Grito de Guerra",
    "description": "-5 al Ataque de los Enemigos x nivel"
  },
  {
    "name": "Impulso",
    "description": "1 Acción de Movimiento Total por nivel sin consumir acción."
  },
  {
    "name": "Proteger",
    "description": "Protege a 1 aliado por nivel dentro del rango de movimiento."
  },
  {
    "name": "Provocar",
    "description": "Objetivo: +1 al Daño, -5 a Defensa Física x nivel. Dirige atención al invocador"
  },
  {
    "name": "Ocultarse a plena vista",
    "description": "Cubre un área de 1 casillero x nivel de humo para ocultarse"
  }
];

export const PASIVAS: CompendioEntry[] = [
  {
    "name": "Ambidiestro",
    "description": "+5 al ataque o bloqueo en acción parcial con arma secundaria. Desbloquea bonificadores únicos"
  },
  {
    "name": "Aptitud",
    "description": "+5 a todas las tiradas de una habilidad específica x nivel"
  },
  {
    "name": "Canto de Vida",
    "description": "+1 de HP x nivel"
  },
  {
    "name": "Danza del Viento",
    "description": "+5 a la Defensa pasiva x nivel"
  },
  {
    "name": "Resistencia Máxima",
    "description": "+1 a todas las Resistencias x nivel"
  },
  {
    "name": "Furia de Dragón",
    "description": "+1 al Daño x nivel"
  },
  {
    "name": "Reflejos",
    "description": "+5 a Iniciativa x nivel"
  },
  {
    "name": "Resonancia",
    "description": "Gana las propiedades de uno de los 10 elementos. Además tiene +5 x nivel a las tiradas de magia de dicho elemento"
  }
];


export type CompendioKey =
  | 'maniobrasMarciales'
  | 'maniobrasMisticas'
  | 'especiales'
  | 'pasivas';

const COMPENDIO_SOURCES: Record<CompendioKey, CompendioEntry[]> = {
  maniobrasMarciales: MANIOBRAS_MARCIALES,
  maniobrasMisticas: MANIOBRAS_MISTICAS,
  especiales: ESPECIALES,
  pasivas: PASIVAS,
};

export function normalizeCompendioName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const COMPENDIO_INDEX: Record<CompendioKey, Map<string, string>> = {
  maniobrasMarciales: new Map(),
  maniobrasMisticas: new Map(),
  especiales: new Map(),
  pasivas: new Map(),
};
for (const key of Object.keys(COMPENDIO_SOURCES) as CompendioKey[]) {
  for (const entry of COMPENDIO_SOURCES[key]) {
    COMPENDIO_INDEX[key].set(normalizeCompendioName(entry.name), entry.description);
  }
}

export function findCompendioDescription(
  key: CompendioKey,
  name: string
): string | null {
  const index = COMPENDIO_INDEX[key];
  const target = normalizeCompendioName(name);
  const exact = index.get(target);
  if (exact) return exact;
  // Fallback: coincidencia parcial para variantes de nombre entre la ficha y
  // el compendio (p. ej. "Golpe aturdidor" ↔ "Aturdidor").
  for (const [name2, description] of index) {
    if (target.length >= 4 && name2.length >= 4) {
      if (target.includes(name2) || name2.includes(target)) {
        return description;
      }
    }
  }
  return null;
}
