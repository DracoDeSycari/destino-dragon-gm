# SPECS.md - Destino Dragón GM (Game Master)

## 1. Visión General
Aplicación móvil de uso offline orientada al **Master** de un TTRPG custom, para facilitar la creación y administración de monstruos. Comparte arquitectura, estética y sistema de dados con `destino-dragon-combat`.

## 2. Stack Tecnológico & Arquitectura
- **Framework:** React Native con Expo (TypeScript), compatible con Expo Go (sin prebuild ni compilación nativa personalizada).
- **Almacenamiento Local:** AsyncStorage (100% offline, sin dependencias de backend).
- **Navegación:** React Navigation (native stack).
- **Estilo:** React Native StyleSheet estándar, misma paleta que destino-dragon-combat (`#f5f6fa` fondo, `#2f6fed` primario, `#2c3e50` texto, tarjetas blancas con borde `#e1e4ea`).

## 3. Modelo de Datos

### Monster
- `id`: string (UUID)
- `name`: string — texto plano que escribe el Master.
- `category`: MonsterCategory — la **categoría general** del monstruo, desde un Selectable. 16 categorías: Aberración, Bestia, Celestial, Constructo, Dragón, Elemental, Espíritu, Feérico, Gigante, Hongo, Humanoide, Infernal, Limo, Monstruosidad, No-muerto, Planta. (Reemplaza a las anteriores "Espectro" → Espíritu y "Mágico" → absorbida por Monstruosidad/Feérico/Elemental.)
- `type`: MonsterType — el **tipo específico** dentro de la categoría, desde un Selectable filtrado por la categoría elegida (ej.: Humanoide → Ladrón; Bestia → Oso; Constructo → Gólem de Carne). Más de **340 tipos** definidos en `src/types/monster.ts` (`MONSTER_TYPES_BY_CATEGORY`). Reglas de nomenclatura: los tipos **nunca referencian un elemento** (el elemento se elige aparte; ej. "Gólem", no "Gólem de Hielo") y **siempre son individuos** (sin enjambres ni grupos).
- `element`: MonsterElement — Ninguna, Agua, Aire, Energía, Fuego, Hielo, Luz, Mineral, **Oscuridad**, Sonido, Tierra (la tabla de materiales de destino-dragon-combat más Oscuridad).
- `level`: number — rango **1 a 10**.
- Valores derivados (se recalculan y guardan con el monstruo):
  - `attribute`: **nivel + 1** hasta nivel 3 inclusive; desde nivel 4, igual al nivel (rango 2-10).
  - `defense` (Defensa): base **10 + (nivel − 1) × 5** (nivel 1 = 10 … nivel 10 = 55), **ajustable manualmente** (ver mecánica de Pool).
  - `roll` (Tirada): nivel 1 = **4k2**, nivel 2 = **5k3**, nivel 3 = **7k4**, nivel 4 = **8k4**, nivel 5 = **10k5**; del nivel 6 al 10 se mantiene **10k5** sumando **+5 por nivel** (nivel 10 = 10k5 **+25**).
  - `pool`: valor base **nivel × 2** (de 2 a 20 según el nivel), **modificable manualmente en un rango de 0 a 40** (ver mecánica de Pool).
  - `damageBonus` (Bono de Daño) y `resistanceBonus` (Bono de Resistencia): **la suma de ambos es exactamente el pool**.
  - `damage` (Daño): **Atributo × (5 + Bono de Daño)**.
  - `resistance` (Resistencia): **Atributo × (5 + Bono de Resistencia)**.
  - `hp`: **nivel × 2**.
  - `loot`: calidad del material que entrega, por nivel (1→10): **1, 2, 2, 3, 3, 4, 4, 5, 5, 6**.

### Mecánica de Defensa ↔ Pool
- La Defensa y el Pool están acoplados por un **ajuste**: `defensa = 5 + nivel × 5 + ajuste` y `pool = nivel × 2 − ajuste`.
- En la fila de Defensa hay botones **+** y **−**:
  - **+**: suma **5** a la Defensa y **resta 1 del Pool**.
  - **−**: resta **5** a la Defensa y **suma 1 al Pool**.
- Así, reducir o aumentar la defensa del monstruo altera su capacidad de daño o resistencia (el pool se reparte entre ambos bonos).
- Límites: la defensa **nunca baja de 10** (al estar en 10, el botón **−** se pone gris), el pool **nunca baja de 0 ni supera 40**; los botones se deshabilitan (grises) al llegar a un límite.
- Al cambiar el nivel, el pool vuelve a **nivel × 2** (el ajuste de defensa se reinicia) y el bono de daño se re-clampa al nuevo pool.

## 4. Pantallas & Flujos

### Pantalla 1: Home
- Dos secciones: **🎲 Construcción de Monstruos**, **📖 Biblioteca de Monstruos** y **🎁 Recompensas**.
- Pie con versión de la app.

### Pantalla 2: Construcción de Monstruos (Builder)
- Misma pantalla para crear (sin parámetro) y editar (`monsterId` precarga los valores; al guardar se conserva el `id`, upsert).
- Formulario:
  - **Nombre:** entrada de texto plano (único campo con teclado).
  - **Categoría / Tipo:** dos Selectables en cascada, sin teclado. La **Categoría** filtra la lista del **Tipo**; al cambiar la categoría se elige un tipo al azar dentro de ella. Junto al Tipo hay un botón **🎲** que elige un tipo al azar **dentro de la categoría ya elegida**. Ambos vienen **preseleccionados al azar** al crear (categoría al azar → tipo al azar de esa categoría).
  - **Elemento:** Selectable con los elementos de destino-dragon-combat más Oscuridad: Ninguna, Agua, Aire, Energía, Fuego, Hielo, Luz, Mineral, Oscuridad, Sonido, Tierra (preselección aleatoria).
  - **Nivel:** chips seleccionables 1-10; al cambiarlo se recalculan todos los datos automáticamente (el pool vuelve a nivel × 2).
  - **Estadísticas:** Atributo, Defensa (con botones +/− que la intercambian con el pool, ver mecánica Defensa ↔ Pool), HP, Loot y Tirada.
  - **Pool:** muestra el pool actual; los **chips de Daño y Resistencia funcionan como botones** para repartir el pool: tocar Daño suma 1 a su bono y resta 1 del de Resistencia, y viceversa (límites: bono 0 y bono ≤ pool). Daño y Resistencia se muestran calculados en tiempo real.
- Botón **🎲 Regenerar:** al pie de la sección Identidad; vuelve a sortear al azar Categoría (con su tipo), Elemento y la división del pool (mantiene el nivel).
- Botón **Guardar Monstruo / Guardar Cambios:** valida el nombre, persiste localmente y navega a la Biblioteca (nuevo) o vuelve atrás (edición).

### Pantalla 3: Biblioteca de Monstruos (Library)
- Lista de monstruos guardados con sus datos más relevantes: **Nombre, Tipo, Elemento y Nivel** (más Tirada y Defensa de referencia).
- Botón "✕" en cada tarjeta: eliminar con confirmación.
- Al elegir un monstruo se abre el **Detalle**.

### Pantalla 4: Detalle de Monstruo (solo visualización)
- Cabecera con **Nombre · Nivel**.
- Secciones de solo lectura: Datos (Categoría, Tipo, Elemento, Nivel), Estadísticas (Atributo, Defensa, HP, Loot), Pool y Bonos (Pool, Bono de Daño, Bono de Resistencia, Daño, Resistencia).
- **Tirada:** tarjeta táctil; al tocarla se **invoca el módulo de lanzamiento de dados** con los parámetros del monstruo (pool, keep y bonificador de su tirada), se realiza la tirada y se muestra el desglose y total exactamente igual que en destino-dragon-combat (explosión de 10s, cancelación de 1s, dados extra siempre sumados, aviso de desgaste de equipo, total mínimo 0). Tocar de nuevo vuelve a tirar.
- Acciones: **✎ Editar** (abre el Builder con los datos precargados), **⧉ Duplicar** (crea una copia con id nuevo y nombre `" (copia)"` y la abre en el Builder para ajustar la nueva versión) y **✕ Eliminar** (con confirmación).

## 5. Componentes reutilizados
- **SelectModal:** mismo componente de selectable (modal desplegable, sin teclado) de destino-dragon-combat; se usa siempre que sea posible para evitar entradas de teclado.
- **Módulo de dados:** misma utilidad `rollInitiative` (Roll & Keep con explosión de 10s y cancelación de 1s) y misma vista de desglose (`DiceRollView`), extraída a componente reutilizable.

### Pantalla 5: Recompensas
- Generador de recompensas de misión: el Master elige **Nivel de misión (1-5)**, **Cantidad (1-10)** y **Categorías** (multi-selección de chips; sin selección = todas) y toca **Generar**.
- **El oro siempre se genera** además de las N recompensas: rango por nivel de misión calibrado con las fórmulas de gremios (Nv1 30-70 · Nv2 80-140 · Nv3 180-290 · Nv4 400-620 · Nv5 900-1400 po).
- **Categorías de recompensa:** Armas (con su estilo indicado: Pequeña/Mediana/Larga/Pesada/Distancia — Distancia incluye Cetro y Varita), Protección (armaduras y **túnicas** en 3 pesos — las túnicas equivalen a armadura con bono a **Resistencia Espiritual** — y escudos), Equipo Periférico (5 slots con ~25 efectos: resistencias, tiradas, movimiento +1/+2/+3 y especiales como Visión en la oscuridad, Termorregulación, Ancla espiritual…), Monturas y Compañeros (4-5 ejemplos por calidad + 16 entrenamientos), Objetos Mágicos (Combate 17 ejemplos, Útil 16 ejemplos y **Pergaminos** consumibles de un solo uso — efecto de los 23 dominios o efectos puntuales, Nivel 1/2/3 con valores 10/25/60 po), Alquimia (12 tipos: pociones de recuperación, tónicos de maná, elixires de dominio, venenos, aceites imbuidores, antídotos, humo denso, fuego alquímico, catalizadores…), Cocina y Provisiones (banquetes/raciones/bebidas), Materiales (7 tipos de creación + elemento, compatible con el formato de materiales de destino-dragon-combat), **Herramientas (dos familias separadas: de creación por disciplina y mágicas por Tradición, cada una con bono +0/+5/+10/+15)**, Bienes Varios y Gemas y Objetos de Arte (valor puro para comerciar) e Intangibles (favor de gremio, contactos, información, servicios — sin Fama).
- **Calidad del botín:** distribución ponderada según el nivel de la misión (calidad ≈ nivel, con jackpot +1 y degradación −1/−2).
- **Mejoras (mundo fantástico):** aparición frecuente (75% en armas/protección, 60% en periférico/monturas); cantidad sesgada al máximo permitido (Calidad − 1; periférico máx 1 con nivel ≤ Calidad − 2); nivel de mejora sesgado a Perfecta; efectos: 60% físicos (de la lista de creación, escalados por nivel — maniobras/habilidades/pasivas también +1/+2/+3) y 40% mágicos (propiedad elemental o efecto de dominio de los 23).
- Cada tarjeta muestra icono de categoría (game-icons, teñido por elemento cuando aplica), nombre con calidad, detalles y **valor estimado en po** (bases de la hoja de costos; formato po/pp/pc).
- Acciones: 🎲 regenerar tarjeta individual; el oro se regenera completo con su botón. **Pantalla efímera: no se persiste nada.**
- Botón **📋 Catálogo de Recompensas**: abre el **Catálogo**, un listado de inspección con todas las opciones posibles organizadas por categoría (chips "Todas" + una por categoría). Muestra armas por estilo con su bono base, protección (armaduras/túnicas/escudos), slots de equipo periférico con sus mejoras posibles, monturas por calidad con entrenamientos, objetos mágicos con valores, tipos de poción + los 23 dominios, cocina/bebidas con valores y bonos, materiales con sus valores por unidad y elementos, herramientas y tradiciones, bienes con precios, gemas/objetos de arte con valores por calidad e intangibles. Incluye las reglas de mejora (costos por nivel, límites Calidad − 1 / Calidad − 2). Solo lectura, sin persistencia.

## 6. Iconos de Categorías
- Cada categoría tiene un **icono glyph** (game-icons.net, CC BY 3.0 — Lorc, Delapouite & contributors) en `assets/icons/monster-<categoria>.png` (128px, negro sobre transparencia).
- El icono se **tiñe en runtime** con el color del **elemento** del monstruo (`tintColor`), paleta definida en `MONSTER_ELEMENT_COLORS` (Ninguna gris, Agua azul, Aire turquesa, Energía naranja, Fuego rojo, Hielo celeste, Luz dorado, Mineral gris piedra, Oscuridad azul noche, Sonido violeta, Tierra marrón).
- Componente `MonsterIcon` (mapas estáticos de `require`): **Fase 2** — más de **190 tipos icónicos tienen icono propio** (`monsterTypeIcons.ts`, generado a partir de game-icons.net); los tipos sin icono propio caen al icono de su **categoría**. Se muestra en la **Biblioteca** (48px a la izquierda de la ficha), en el **Detalle** (72px al inicio de Datos) y en el **Constructor** (72px al inicio de Identidad, reaccionando en vivo a los cambios de categoría, tipo y elemento).
- Atribución en el footer de la app: "Destino Dragón GM por Gonzalo Cufré · v<versión>" y debajo "Iconos de criaturas por Lorc, Delapouite & contributors (game-icons.net) · CC BY 3.0".

## 7. Criterios de Calidad
- Toda la persistencia es local (AsyncStorage); sin servicios en la nube.
- Interfaz táctil cómoda; teclado solo para el nombre del monstruo.
- Los datos derivados nunca quedan inconsistentes: el clamp del pool garantiza que Bono de Daño + Bono de Resistencia = Pool en todo momento (también al importar datos viejos o cambiar el nivel).
