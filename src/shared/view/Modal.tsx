import { useEffect, useRef, type ReactNode } from 'react';
import { IcoCerrar } from '@shared/view/Iconos';

interface Props {
  titulo: string;
  descripcion?: string;
  ancho?: boolean;
  onCerrar: () => void;
  children: ReactNode;
  pie?: ReactNode;
}

export function Modal({ titulo, descripcion, ancho, onCerrar, children, pie }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    const primero = caja.current?.querySelector<HTMLElement>('input, select, textarea, button.prim, button');
    primero?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onCerrar(); } };
    document.addEventListener('keydown', tecla, true);
    return () => { document.removeEventListener('keydown', tecla, true); anterior?.focus?.(); };
  }, [onCerrar]);

  return (
    <div className="modal-fondo" onMouseDown={(e) => { if (e.target === e.currentTarget) onCerrar(); }}>
      <div ref={caja} className={`modal ${ancho ? 'ancho' : ''}`} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="modal-cab">
          <div style={{ display: 'grid', gap: 4 }}>
            <h2>{titulo}</h2>
            {descripcion && <p className="muted">{descripcion}</p>}
          </div>
          <button type="button" className="btn fantasma icono chico" onClick={onCerrar} aria-label="Cerrar"><IcoCerrar tam={16} /></button>
        </div>
        {children}
        {pie && <div className="modal-pie">{pie}</div>}
      </div>
    </div>
  );
}
