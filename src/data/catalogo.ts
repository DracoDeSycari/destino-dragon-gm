// Listas de objetivos para las mejoras generadas aleatoriamente.
// Copia de src/data/catalogo.ts de destino-dragon-combat (fuente de verdad).
// Solo las secciones que necesitan las mejoras del botín: maniobras
// marciales, especiales, pasivas y tradiciones mágicas (más habilidades,
// conocimientos y creación por completitud del espejo).

export type CatalogoSection =
  | 'habilidades'
  | 'conocimientos'
  | 'maniobrasMarciales'
  | 'creacion'
  | 'especiales'
  | 'pasivas'
  | 'tradicionesMagicas';

export const CATALOGO: Record<CatalogoSection, string[]> = {
  habilidades: [
    'Acrobacias',
    'Alerta',
    'Atletismo',
    'Av. Intenciones',
    'Cabalgar',
    'Cerrajería',
    'Comercio',
    'Concentración',
    'Escudriñar',
    'Esquivar',
    'Etiqueta',
    'Expresión',
    'Intimidación',
    'Liderazgo',
    'Meditación',
    'Mentir',
    'Pr. Auxilios',
    'Prestidigitación',
    'Seducción',
    'Sigilo',
    'Supervivencia',
  ],
  conocimientos: [
    'Arcano',
    'Ciencias',
    'Espiritual',
    'Historia y Leyendas',
    'Naturaleza',
    'Religión',
    'Reinos y Heráldica',
  ],
  maniobrasMarciales: [
    'Ataque Furtivo',
    'Carga',
    'Desarmar',
    'Golpe aturdidor',
    'Golpes Sangrantes',
    'Juego de pies',
    'Mantener a Raya',
    'Perforante',
    'Precisión',
    'Ráfaga',
    'Romper defensa',
    'Torbellino',
  ],
  creacion: [
    'Alquimia',
    'Artesanía',
    'Cocinar',
    'Encantar',
    'Herrería',
    'Mecánica',
    'Sastrería',
  ],
  especiales: [
    'Ancestro',
    'Anticipar',
    'Arengar',
    'Atraer',
    'Aura',
    'Drenar vida',
    'Grito de Guerra',
    'Impulso',
    'Proteger',
    'Provocar',
    'Ocultarse a plena vista',
  ],
  pasivas: [
    'Ambidiestro',
    'Aptitud',
    'Canto de Vida',
    'Danza del Viento',
    'Furia de Dragón',
    'Reflejos',
    'Resistencia Máxima',
    'Resonancia Elemental',
  ],
  tradicionesMagicas: [
    'Artes Marciales',
    'Canalización Artística',
    'Devoción',
    'Encantamiento Marcial',
    'Magia de Sangre',
    'Magia Rúnica',
    'Mecanomancia',
    'Pacto Espiritual',
    'Palabra Verdadera',
    'Trance Místico',
  ],
};
