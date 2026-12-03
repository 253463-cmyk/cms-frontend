export interface Toast {
  id: string;
  texto: string;
  error?: boolean;
  accion?: { texto: string; alHacer?: () => void; href?: string };
}

export interface Confirmacion {
  texto: string;
  boton: string;
  peligro?: boolean;
  resolver: (ok: boolean) => void;
}

export interface PeticionTexto {
  titulo: string;
  valor: string;
  ayuda?: string;
  resolver: (valor: string | null) => void;
}

export class ErrorApi extends Error {
  status: number;
  constructor(mensaje: string, status: number) {
    super(mensaje);
    this.status = status;
  }
}
