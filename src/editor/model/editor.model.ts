export type Estado = 'borrador' | 'publicado' | 'cambios_sin_publicar';
export type TipoArticulo = 'proyecto' | 'materia' | 'practica' | 'reflexion';
export type Sitio = 'blog' | 'landing';
export type FiltroLista = 'todos' | 'borradores' | 'publicados' | 'papelera';
export type EstadoGuardado = 'guardado' | 'pendiente' | 'guardando' | 'error';
export type Vista = 'escritorio' | 'celular';

export interface DocumentoResumen {
  id: number;
  tipo: 'post' | 'landing' | 'perfil';
  titulo: string;
  slug: string;
  resumen: string;
  contexto: string;
  etiquetas: string[];
  portada_url: string | null;
  plantilla_id: number | null;
  plantilla: string | null;
  tipo_articulo: TipoArticulo | null;
  estado: Estado;
  autor: string | null;
  creado: string;
  actualizado: string;
  publicado_en: string | null;
  primera_publicacion: string | null;
}

export interface Documento extends DocumentoResumen {
  contenido: Record<string, unknown>;
}

export interface ListaDocumentos {
  total: number;
  pagina: number;
  limite: number;
  documentos: DocumentoResumen[];
}

export interface PlantillaBreve {
  id: number;
  nombre: string;
  tipo: 'articulo' | 'landing';
  descripcion: string;
  preset: string;
  archivada: boolean;
}

/** Campos de la publicación que se editan en el panel derecho (no en la página). */
export interface Metadatos {
  slug: string;
  etiquetas: string[];
  portada: string;
  tipo_articulo: TipoArticulo | '';
  plantilla_id: number | null;
}

export const TIPOS_ARTICULO: { id: TipoArticulo; nombre: string; ayuda: string }[] = [
  { id: 'proyecto', nombre: 'Proyecto', ayuda: 'Algo que construiste: app, sitio, prototipo' },
  { id: 'materia', nombre: 'Materia', ayuda: 'Lo que aprendiste en una asignatura' },
  { id: 'practica', nombre: 'Práctica', ayuda: 'Un ejercicio o laboratorio paso a paso' },
  { id: 'reflexion', nombre: 'Reflexión', ayuda: 'Tu opinión o aprendizajes del cuatrimestre' },
];

export const NOMBRE_ESTADO: Record<Estado, string> = {
  borrador: 'Borrador',
  publicado: 'Publicado',
  cambios_sin_publicar: 'Cambios sin publicar',
};

export const SECCIONES_LANDING: { clave: string; nombre: string; ayuda: string; ocultable: boolean }[] = [
  { clave: 'nav', nombre: 'Menú superior', ayuda: 'Tu nombre y los enlaces de arriba', ocultable: false },
  { clave: 'hero', nombre: 'Portada', ayuda: 'El saludo grande y tu foto', ocultable: true },
  { clave: 'sobre_mi', nombre: 'Sobre mí', ayuda: 'Quién eres y tus rasgos', ocultable: true },
  { clave: 'servicios', nombre: 'Servicios', ayuda: 'Lo que ofreces', ocultable: true },
  { clave: 'disenos', nombre: 'Diseños', ayuda: 'Tus proyectos con imagen', ocultable: true },
  { clave: 'tecnologias', nombre: 'Tecnologías', ayuda: 'Herramientas que usas', ocultable: true },
  { clave: 'proceso', nombre: 'Proceso', ayuda: 'Tus etapas de trabajo', ocultable: true },
  { clave: 'contacto', nombre: 'Contacto', ayuda: 'Correo y redes sociales', ocultable: false },
];

export const ESTILOS_PARRAFO: { id: string; nombre: string; atajo: string }[] = [
  { id: 'parrafo', nombre: 'Normal', atajo: 'Alt+0' },
  { id: 'subtitulo', nombre: 'Título 2', atajo: 'Alt+2' },
  { id: 'subsubtitulo', nombre: 'Título 3', atajo: 'Alt+3' },
  { id: 'cita', nombre: 'Cita', atajo: 'Alt+Q' },
];

/** Estilo del párrafo donde está el cursor, a partir de los formatos de Quill. */
export function estiloDeFormatos(f: Record<string, unknown>): string {
  if (f.blockquote) return 'cita';
  if (f.header === 2) return 'subtitulo';
  if (f.header === 3) return 'subsubtitulo';
  return 'parrafo';
}

interface OpDelta { insert?: unknown }

/** Palabras del texto de un post (Delta de Quill) más título y resumen. */
export function contarPalabras(ops: OpDelta[] | undefined, ...extras: string[]): number {
  const texto = [...extras, ...(ops ?? []).map((o) => (typeof o.insert === 'string' ? o.insert : ' '))].join(' ');
  return (texto.match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu) ?? []).length;
}

/** Minutos de lectura con 200 palabras por minuto (mínimo 1). */
export const minutosLectura = (palabras: number) => Math.max(1, Math.round(palabras / 200));

/** "Docker, APIs , ,Linux" → ["Docker", "APIs", "Linux"] sin repetidos. */
export function separarEtiquetas(texto: string): string[] {
  const vistas = new Set<string>();
  return texto.split(',').map((t) => t.trim()).filter((t) => {
    const k = t.toLowerCase();
    if (!t || vistas.has(k)) return false;
    vistas.add(k);
    return true;
  }).slice(0, 12);
}

/** Lo que el lienzo (iframe) expone en window.lienzo. */
export interface Lienzo {
  tipo: 'post' | 'landing';
  datos: () => Record<string, unknown>;
  formatoActual: () => Record<string, unknown>;
  deshacer: () => void;
  rehacer: () => void;
  enfocar: (donde?: string) => void;
  alternarFormato?: (nombre: string) => void;
  bloque?: (cual: string) => void;
  lista?: (cual: 'bullet' | 'ordered') => void;
  enlace?: (url: string) => void;
  insertarImagen?: (url: string) => void;
  insertarSeparador?: () => void;
  ponerPortada?: (url: string) => void;
  etiquetas?: (lista: string[]) => void;
  secciones?: () => { clave: string; visible: boolean }[];
  visibilidad?: (clave: string, visible: boolean) => void;
  irASeccion?: (clave: string) => void;
  cerrarEmergentes?: () => boolean;
}

/** Lo que el editor (esta app) expone al lienzo en window.editorCMS. */
export interface PuenteEditor {
  cambio: () => void;
  formatos: (f: Record<string, unknown>) => void;
  tecla: (e: KeyboardEvent) => boolean;
  pedirImagen: (listo: (url: string) => void) => void;
  aviso: (texto: string, op?: { error?: boolean }) => void;
  listo: () => void;
}
