export interface Usuario {
  id: number;
  email: string;
  nombre: string;
}

export interface Sesion {
  usuario: Usuario | null;
  csrf: string;
  sitio_url: string;
}

export type Modulo = 'dashboard' | 'editor' | 'plantillas';
export type Tema = 'claro' | 'oscuro';

export const MODULOS: { id: Modulo; nombre: string; tecla: string; ayuda: string }[] = [
  { id: 'dashboard', nombre: 'Dashboard', tecla: 'D', ayuda: 'Visitas de tu blog y tu landing' },
  { id: 'editor', nombre: 'Editor', tecla: 'E', ayuda: 'Escribe y publica en tu blog o tu landing' },
  { id: 'plantillas', nombre: 'Plantillas', tecla: 'P', ayuda: 'Colores, letras y espacios por capas' },
];

export const ATAJOS_GLOBALES: { teclas: string[]; que: string }[] = [
  { teclas: ['G', 'D'], que: 'Ir al Dashboard' },
  { teclas: ['G', 'E'], que: 'Ir al Editor' },
  { teclas: ['G', 'P'], que: 'Ir a Plantillas' },
  { teclas: ['Alt', 'B'], que: 'Abrir o cerrar el menú lateral' },
  { teclas: ['Alt', 'T'], que: 'Cambiar tema claro / oscuro' },
  { teclas: ['?'], que: 'Ver esta lista de atajos' },
  { teclas: ['Esc'], que: 'Cerrar ventanas y paneles' },
];

export function moduloDeHash(hash: string): Modulo {
  const h = hash.replace(/^#\/?/, '').split('/')[0];
  return (MODULOS.find((m) => m.id === h)?.id ?? 'dashboard');
}
