/**
 * Perfil del blog: lo que se edita del blog además de las entradas.
 * Foto de perfil, cuatrimestre, proyectos, trayectoria y "Sobre mí" (información, habilidades y competencias).
 * Tipos y funciones puras, sin React.
 */

export interface Ficha {
  nombre: string;
  carrera: string;
  universidad: string;
  cuatrimestre: string;
  anio: string;
  foto: string | null;
  titular: string;
  acento: string;
  presentacion: string;
}
export interface Dato { dato: string; valor: string }
export interface Habilidad { area: string; titulo: string; items: string[] }
export interface Competencia { titulo: string; descripcion: string }
export interface SobreMi {
  parrafos: string[];
  formacion: Dato[];
  habilidades: Habilidad[];
  competencias: Competencia[];
  meta: string;
}
export interface Proyecto {
  titulo: string;
  contexto: string;
  descripcion: string;
  rol: string;
  equipo: string;
  tecnologias: string[];
  imagen: string | null;
  enlace: string;
  destacado: boolean;
}
export interface Etapa { cuatrimestre: string; etiqueta: string; descripcion: string; actual: boolean }

export interface PerfilDatos {
  perfil: Ficha;
  sobre_mi: SobreMi;
  proyectos: Proyecto[];
  trayectoria: Etapa[];
}

/** Pestañas del Blog en el editor. `pagina` es la página del blog que se muestra en la vista previa. */
export type PestanaBlog = 'entradas' | 'perfil' | 'proyectos' | 'trayectoria' | 'sobre-mi';
export type PaginaBlog = 'inicio' | 'proyectos' | 'sobre_mi';

export const PESTANAS_BLOG: { id: PestanaBlog; nombre: string; ayuda: string; pagina: PaginaBlog }[] = [
  { id: 'entradas', nombre: 'Entradas', ayuda: 'Publicar y editar tus entradas', pagina: 'inicio' },
  { id: 'perfil', nombre: 'Foto y cuatrimestre', ayuda: 'Tu foto, tu ficha y la portada del blog', pagina: 'inicio' },
  { id: 'proyectos', nombre: 'Proyectos', ayuda: 'Agregar y ordenar tus proyectos', pagina: 'proyectos' },
  { id: 'trayectoria', nombre: 'Trayectoria', ayuda: 'Tu avance cuatrimestre por cuatrimestre', pagina: 'inicio' },
  { id: 'sobre-mi', nombre: 'Sobre mí', ayuda: 'Información, habilidades y competencias', pagina: 'sobre_mi' },
];

export const esPestanaBlog = (x: string | undefined): x is PestanaBlog =>
  PESTANAS_BLOG.some((p) => p.id === x);

export const nuevoProyecto = (): Proyecto => ({
  titulo: 'Nuevo proyecto', contexto: '', descripcion: '', rol: '', equipo: '', tecnologias: [], imagen: null,
  enlace: '', destacado: false,
});
export const nuevaEtapa = (n: number): Etapa => ({
  cuatrimestre: `${n}.º`, etiqueta: '', descripcion: '', actual: false,
});
export const nuevaHabilidad = (): Habilidad => ({ area: '', titulo: 'Nueva habilidad', items: [] });
export const nuevaCompetencia = (): Competencia => ({ titulo: 'Nueva competencia', descripcion: '' });
export const nuevoDato = (): Dato => ({ dato: '', valor: '' });

/** Completa lo que falte para que la vista nunca truene con datos viejos o incompletos. */
export function normalizarPerfil(d: Partial<PerfilDatos> | undefined): PerfilDatos {
  const f = d?.perfil ?? ({} as Partial<Ficha>);
  const s = d?.sobre_mi ?? ({} as Partial<SobreMi>);
  return {
    perfil: {
      nombre: f.nombre ?? '', carrera: f.carrera ?? '', universidad: f.universidad ?? '',
      cuatrimestre: f.cuatrimestre ?? '', anio: f.anio ?? '', foto: f.foto ?? null,
      titular: f.titular ?? '', acento: f.acento ?? '', presentacion: f.presentacion ?? '',
    },
    sobre_mi: {
      parrafos: s.parrafos ?? [], formacion: s.formacion ?? [], habilidades: s.habilidades ?? [],
      competencias: s.competencias ?? [], meta: s.meta ?? '',
    },
    proyectos: d?.proyectos ?? [],
    trayectoria: d?.trayectoria ?? [],
  };
}

// ---------- listas: agregar, quitar y mover sin mutar ----------
export function mover<T>(lista: T[], i: number, delta: -1 | 1): T[] {
  const j = i + delta;
  if (j < 0 || j >= lista.length) return lista;
  const copia = [...lista];
  [copia[i], copia[j]] = [copia[j], copia[i]];
  return copia;
}
export const quitar = <T,>(lista: T[], i: number): T[] => lista.filter((_, k) => k !== i);
export const cambiar = <T,>(lista: T[], i: number, valor: T): T[] => lista.map((x, k) => (k === i ? valor : x));

/** "React, Java,  MySQL," → ["React", "Java", "MySQL"] */
export const separarComas = (texto: string): string[] =>
  texto.split(',').map((x) => x.trim()).filter(Boolean);

/** Solo una etapa puede ser la actual. */
export const marcarActual = (lista: Etapa[], i: number): Etapa[] =>
  lista.map((e, k) => ({ ...e, actual: k === i ? !e.actual : false }));

/** Solo un proyecto se destaca en el inicio. */
export const marcarDestacado = (lista: Proyecto[], i: number): Proyecto[] =>
  lista.map((p, k) => ({ ...p, destacado: k === i ? !p.destacado : false }));
