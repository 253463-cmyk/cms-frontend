export type Periodo = '1d' | '1w' | '2w' | '1m' | '3m' | '1y';
export type SitioId = 'landing' | 'blog';
export type FiltroSitio = 'todos' | SitioId;

export const PERIODOS: { id: Periodo; nombre: string; largo: string }[] = [
  { id: '1d', nombre: '1 día', largo: 'Últimas 24 horas' },
  { id: '1w', nombre: '1 semana', largo: 'Última semana (7 días)' },
  { id: '2w', nombre: '2 semanas', largo: 'Últimas 2 semanas' },
  { id: '1m', nombre: '1 mes', largo: 'Último mes (30 días)' },
  { id: '3m', nombre: '3 meses', largo: 'Últimos 3 meses' },
  { id: '1y', nombre: '1 año', largo: 'Último año' },
];

export interface Articulo {
  id: string;
  documento_id: number | null;
  titulo: string;
  categoria: string;
  ruta: string;
  visitas: number;
  visitantes: number;
  retencion: number;
  tendencia: number | null;
}

export interface Resumen {
  visitas: number;
  visitantes: number;
  retencion: number;
  proporcion: number;
  cambio_visitas: number | null;
  cambio_visitantes: number | null;
  cambio_retencion: number | null;
}

export interface Sitio extends Resumen {
  id: SitioId;
  nombre: string;
  ruta: string;
  dominio: string;
  articulos: Articulo[];
}

export interface FilaRanking extends Articulo {
  sitio: SitioId;
  sitio_nombre: string;
}

export interface PuntoSerie {
  fecha: string;
  visitas: number;
  visitantes: number;
}

export interface Panel {
  periodo: Periodo;
  dias: number;
  sitio: FiltroSitio;
  sitios: Sitio[];
  global: Resumen & { sitios: number; articulos: number };
  ranking: FilaRanking[];
  serie: PuntoSerie[];
}

/** El color sigue al sitio (nunca a su posición), y viene de los tokens del tema. */
export const colorSitio = (id: SitioId) => `var(--sitio-${id})`;

export function filtrarRanking(filas: FilaRanking[], busqueda: string, top: number): FilaRanking[] {
  const q = busqueda.trim().toLowerCase();
  const f = q ? filas.filter((r) => `${r.titulo} ${r.categoria} ${r.sitio_nombre}`.toLowerCase().includes(q)) : filas;
  return f.slice(0, top);
}

function celda(v: string | number | null): string {
  const s = v === null ? '' : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** CSV con BOM para que Excel en Windows muestre bien los acentos. */
export function aCsv(p: Panel): string {
  const filas: (string | number | null)[][] = [
    ['Sitio', 'Contenido', 'Categoría', 'Ruta', 'Visitas', 'Visitantes únicos', 'Retención (min)', 'Tendencia (%)'],
    ...p.ranking.map((r) => [r.sitio_nombre, r.titulo, r.categoria, r.ruta, r.visitas, r.visitantes, r.retencion, r.tendencia]),
    [],
    ['Fecha', 'Visitas', 'Visitantes únicos'],
    ...p.serie.map((s) => [s.fecha, s.visitas, s.visitantes]),
  ];
  return '﻿' + filas.map((f) => f.map(celda).join(',')).join('\r\n');
}

/** Escala "bonita" para el eje Y: 0 … tope en 4 pasos redondos. */
export function escalaY(max: number): number[] {
  if (max <= 0) return [0, 1, 2, 3, 4];
  const bruto = max / 4;
  const mag = 10 ** Math.floor(Math.log10(bruto));
  const paso = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((p) => p >= bruto) ?? bruto;
  return [0, 1, 2, 3, 4].map((i) => +(i * paso).toFixed(2));
}
