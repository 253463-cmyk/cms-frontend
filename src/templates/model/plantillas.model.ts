export type TipoPlantilla = 'articulo' | 'landing';
export type Valor = string | number | boolean;
export type FiltroEstado = 'activas' | 'archivadas' | 'todas';

export interface DefPropiedad {
  etiqueta: string;
  tipo: 'color' | 'numero' | 'fuente' | 'opciones' | 'si_no';
  unidad?: string;
  min?: number;
  max?: number;
  paso?: number;
  opciones?: [string, string][];
}

export interface DefBloque {
  nombre: string;
  fijo: boolean;
  base: Record<string, Valor>;
  hereda: Record<string, string>;
  selectores: string[];
}

export interface DefTipo {
  nombre: string;
  sitio: 'blog' | 'landing';
  capa1: { nombre: string; tokens: Record<string, Valor> };
  capa2: { nombre: string; tokens: string[]; elementos: Record<string, { nombre: string; descripcion?: string; selector?: string }> };
  capa3: { nombre: string; bloques: Record<string, DefBloque> };
  presets: Record<string, { nombre: string; descripcion: string; tokens: Record<string, Valor> }>;
}

export interface Esquema {
  tipos: Record<TipoPlantilla, DefTipo>;
  propiedades: Record<string, DefPropiedad>;
  tokens: Record<string, DefPropiedad>;
  fuentes: string[];
}

export interface Reglas {
  sitio: Record<string, Valor>;
  tipos: Record<string, Record<string, Valor>>;
  bloques: Record<string, Record<string, Valor>>;
}

export interface Plantilla {
  id: number;
  nombre: string;
  tipo: TipoPlantilla;
  descripcion: string;
  preset: string;
  archivada: boolean;
  reglas: Reglas;
  bloques: string[];
  clase_css: string;
  ajustes: { sitio: number; tipos: number; bloques: number };
  documentos: number;
  actualizada: string;
}

/** Nodo elegido en el árbol de capas. */
export type Nodo = { capa: 1 } | { capa: 2; elem: string } | { capa: 3; bloque: string };

export interface Resuelto {
  valor: Valor | null;
  /** De dónde sale el valor, en palabras: "Capa 3 · este bloque", "Capa 1 · Sitio"… */
  origen: string;
  /** true si el valor está definido en el nivel que se está editando. */
  propio: boolean;
}

export const NOMBRE_TIPO: Record<TipoPlantilla, string> = { articulo: 'Blog (artículos)', landing: 'Landing' };

export const GRUPOS_PROPIEDADES: { nombre: string; props: string[] }[] = [
  { nombre: 'Texto', props: ['fuente', 'tamano', 'peso', 'interlineado', 'espaciado_letras', 'mayusculas', 'cursiva', 'alineacion'] },
  { nombre: 'Color', props: ['color', 'fondo', 'borde_color'] },
  { nombre: 'Espacio', props: ['margen_arriba', 'margen_abajo', 'relleno', 'radio'] },
];

/** Tokens del preset: lo que vale "restablecer" en la capa 1. */
export function tokensPreset(t: DefTipo, preset: string): Record<string, Valor> {
  return { ...t.capa1.tokens, ...(t.presets[preset]?.tokens ?? {}) };
}

/** Capa 1: el valor siempre existe; "propio" = distinto del preset. */
export function resolverToken(t: DefTipo, r: Reglas, preset: string, token: string): Resuelto {
  const v = r.sitio[token] ?? tokensPreset(t, preset)[token] ?? null;
  return { valor: v, origen: 'Capa 1 · Sitio', propio: v !== tokensPreset(t, preset)[token] };
}

/** Capa 2: valor del tipo de artículo / sección o, si no tiene, el del sitio. */
export function resolverCapa2(r: Reglas, elem: string, token: string): Resuelto {
  const propio = r.tipos[elem]?.[token];
  if (propio !== undefined) return { valor: propio, origen: 'Capa 2 · este nivel', propio: true };
  if (r.sitio[token] !== undefined) return { valor: r.sitio[token], origen: 'Hereda de Capa 1 · Sitio', propio: false };
  return { valor: null, origen: 'Diseño original', propio: false };
}

/**
 * Capa 3: bloque → base del bloque → token heredado (capa 2 del tipo que se previsualiza, luego capa 1).
 * Es la misma cascada que aplica el CSS generado en el servidor.
 */
export function resolverBloque(t: DefTipo, r: Reglas, bloque: string, prop: string, elem: string | null): Resuelto {
  const propio = r.bloques[bloque]?.[prop];
  if (propio !== undefined) return { valor: propio, origen: 'Capa 3 · este bloque', propio: true };
  const def = t.capa3.bloques[bloque];
  if (def?.base[prop] !== undefined) return { valor: def.base[prop], origen: 'Base del bloque', propio: false };
  const token = def?.hereda[prop];
  if (token) {
    const enCapa2 = elem ? r.tipos[elem]?.[token] : undefined;
    if (enCapa2 !== undefined) return { valor: enCapa2, origen: `Capa 2 · ${t.capa2.elementos[elem as string]?.nombre ?? elem}`, propio: false };
    if (r.sitio[token] !== undefined) return { valor: r.sitio[token], origen: 'Capa 1 · Sitio', propio: false };
  }
  return { valor: null, origen: 'Diseño original', propio: false };
}

/** Pone o quita (valor = null) una regla sin mutar el objeto original. */
export function conRegla(r: Reglas, nodo: Nodo, clave: string, valor: Valor | null): Reglas {
  const copia: Reglas = { sitio: { ...r.sitio }, tipos: { ...r.tipos }, bloques: { ...r.bloques } };
  if (nodo.capa === 1) {
    if (valor !== null) copia.sitio[clave] = valor;
    return copia;
  }
  const grupo = nodo.capa === 2 ? copia.tipos : copia.bloques;
  const id = nodo.capa === 2 ? nodo.elem : nodo.bloque;
  const props = { ...(grupo[id] ?? {}) };
  if (valor === null) delete props[clave]; else props[clave] = valor;
  if (Object.keys(props).length) grupo[id] = props; else delete grupo[id];
  return copia;
}

export function cuantos(r: Reglas, nodo: Nodo, t: DefTipo, preset: string): number {
  if (nodo.capa === 1) return Object.keys(r.sitio).filter((k) => resolverToken(t, r, preset, k).propio).length;
  if (nodo.capa === 2) return Object.keys(r.tipos[nodo.elem] ?? {}).length;
  return Object.keys(r.bloques[nodo.bloque] ?? {}).length;
}

export function filtrarPlantillas(ps: Plantilla[], tipo: TipoPlantilla | 'todas', buscar: string): Plantilla[] {
  const q = buscar.trim().toLowerCase();
  return ps.filter((p) => (tipo === 'todas' || p.tipo === tipo) && (!q || `${p.nombre} ${p.descripcion}`.toLowerCase().includes(q)));
}

export function mostrarValor(v: Valor | null, def?: DefPropiedad): string {
  if (v === null || v === undefined) return '—';
  if (typeof v === 'boolean') return v ? 'Sí' : 'No';
  if (def?.tipo === 'opciones') return def.opciones?.find(([k]) => k === String(v))?.[1] ?? String(v);
  return `${v}${def?.unidad && typeof v === 'number' ? ` ${def.unidad}` : ''}`;
}
