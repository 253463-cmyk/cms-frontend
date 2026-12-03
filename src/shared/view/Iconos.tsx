import type { SVGProps } from 'react';

type Props = SVGProps<SVGSVGElement> & { tam?: number };

function Base({ tam = 18, children, ...resto }: Props) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...resto}>
      {children}
    </svg>
  );
}

export const IcoDashboard = (p: Props) => <Base {...p}><path d="M4 20V11M10 20V4M16 20v-6M22 20H2" /></Base>;
export const IcoEditor = (p: Props) => <Base {...p}><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" /><path d="M14 3v5h5M8 13h8M8 17h5" /></Base>;
export const IcoCapas = (p: Props) => <Base {...p}><path d="M12 3 2 8l10 5 10-5z" /><path d="m2 13 10 5 10-5" /><path d="m2 18 10 5 10-5" opacity=".5" /></Base>;
export const IcoPanel = (p: Props) => <Base {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></Base>;
export const IcoTema = (p: Props) => <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" /></Base>;
export const IcoSalir = (p: Props) => <Base {...p}><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3" /></Base>;
export const IcoMas = (p: Props) => <Base {...p}><path d="M12 5v14M5 12h14" /></Base>;
export const IcoExterno = (p: Props) => <Base {...p}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></Base>;
export const IcoDescargar = (p: Props) => <Base {...p}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Base>;
export const IcoCopiar = (p: Props) => <Base {...p}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></Base>;
export const IcoArchivar = (p: Props) => <Base {...p}><rect x="3" y="4" width="18" height="5" rx="1" /><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4" /></Base>;
export const IcoPapelera = (p: Props) => <Base {...p}><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></Base>;
export const IcoRestaurar = (p: Props) => <Base {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></Base>;
export const IcoBuscar = (p: Props) => <Base {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Base>;
export const IcoOjo = (p: Props) => <Base {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Base>;
export const IcoPersona = (p: Props) => <Base {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Base>;
export const IcoReloj = (p: Props) => <Base {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Base>;
export const IcoPastel = (p: Props) => <Base {...p}><path d="M12 3a9 9 0 1 0 9 9h-9z" /><path d="M15 3.5A9 9 0 0 1 20.5 9H15z" /></Base>;
export const IcoDeshacer = (p: Props) => <Base {...p}><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></Base>;
export const IcoRehacer = (p: Props) => <Base {...p}><path d="m15 14 5-5-5-5" /><path d="M20 9H10a6 6 0 0 0 0 12h3" /></Base>;
export const IcoNegrita = (p: Props) => <Base {...p} strokeWidth={2.4}><path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" /></Base>;
export const IcoCursiva = (p: Props) => <Base {...p}><path d="M19 4h-9M14 20H5M15 4 9 20" /></Base>;
export const IcoSubrayado = (p: Props) => <Base {...p}><path d="M6 4v6a6 6 0 0 0 12 0V4M4 21h16" /></Base>;
export const IcoEnlace = (p: Props) => <Base {...p}><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" /><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" /></Base>;
export const IcoVinetas = (p: Props) => <Base {...p}><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" fill="currentColor" /><circle cx="4.5" cy="12" r="1" fill="currentColor" /><circle cx="4.5" cy="18" r="1" fill="currentColor" /></Base>;
export const IcoNumerada = (p: Props) => <Base {...p}><path d="M10 6h10M10 12h10M10 18h10M4 4h1v4M4 10.5h2l-2 3h2M4 16h2v4H4" /></Base>;
export const IcoImagen = (p: Props) => <Base {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></Base>;
export const IcoSeparador = (p: Props) => <Base {...p}><path d="M3 12h18M7 7h10M7 17h10" opacity="1" /></Base>;
export const IcoCita = (p: Props) => <Base {...p}><path d="M7 7h4v4H8a1 1 0 0 0-1 1v5M14 7h4v4h-3a1 1 0 0 0-1 1v5" /></Base>;
export const IcoEscritorio = (p: Props) => <Base {...p}><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></Base>;
export const IcoCelular = (p: Props) => <Base {...p}><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></Base>;
export const IcoInspector = (p: Props) => <Base {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M15 4v16" /></Base>;
export const IcoVolver = (p: Props) => <Base {...p}><path d="M15 18 9 12l6-6" /></Base>;
export const IcoCerrar = (p: Props) => <Base {...p}><path d="M6 6l12 12M18 6 6 18" /></Base>;
export const IcoTeclado = (p: Props) => <Base {...p}><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" /></Base>;
export const IcoBlog = (p: Props) => <Base {...p}><path d="M4 4h16v16H4z" /><path d="M8 8h8M8 12h8M8 16h5" /></Base>;
export const IcoLanding = (p: Props) => <Base {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M8 13h8M8 16h5" /></Base>;
export const IcoArbol = (p: Props) => <Base {...p}><path d="M6 3v12M6 9h6a3 3 0 0 1 3 3v3M6 15h0" /><circle cx="6" cy="18" r="2" /><circle cx="15" cy="18" r="2" /><circle cx="6" cy="3" r="0.5" /></Base>;
export const IcoCheck = (p: Props) => <Base {...p}><path d="m5 12 5 5 9-10" /></Base>;
