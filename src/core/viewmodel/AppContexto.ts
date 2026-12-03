import { createContext, useContext } from 'react';
import type { Modulo, Usuario } from '@core/model/app.model';

/** Servicios de la app que cualquier módulo puede usar: avisos, confirmaciones y navegación. */
export interface AppServicios {
  usuario: Usuario;
  /** URL del sitio público (blog y landing), p. ej. https://localhost */
  sitioUrl: string;
  avisar: (texto: string, opciones?: { error?: boolean; accion?: { texto: string; alHacer?: () => void; href?: string } }) => void;
  confirmar: (texto: string, boton?: string, peligro?: boolean) => Promise<boolean>;
  preguntar: (titulo: string, valor?: string, ayuda?: string) => Promise<string | null>;
  ir: (m: Modulo, sub?: string) => void;
  subruta: string;
}

export const AppContexto = createContext<AppServicios | null>(null);

export function useApp(): AppServicios {
  const c = useContext(AppContexto);
  if (!c) throw new Error('useApp fuera de AppContexto');
  return c;
}
