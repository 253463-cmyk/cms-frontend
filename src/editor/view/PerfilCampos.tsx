import { useId, useRef, type ReactNode } from 'react';
import { IcoCerrar, IcoImagen } from '@shared/view/Iconos';

/** Piezas pequeñas de formulario para el perfil del blog. Solo dibujan; no guardan nada. */

export function Texto({ etiqueta, valor, onCambio, ayuda, largo, max, placeholder }: {
  etiqueta: string; valor: string; onCambio: (v: string) => void; ayuda?: string; largo?: boolean;
  max?: number; placeholder?: string;
}) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {largo ? (
        <textarea id={id} className="entrada" rows={3} value={valor} maxLength={max} placeholder={placeholder}
          onChange={(e) => onCambio(e.target.value)} />
      ) : (
        <input id={id} className="entrada" value={valor} maxLength={max} placeholder={placeholder}
          onChange={(e) => onCambio(e.target.value)} />
      )}
      {ayuda && <small>{ayuda}</small>}
    </div>
  );
}

/** Lista escrita con comas: "React, Java, MySQL". */
export function Comas({ etiqueta, valor, onCambio, ayuda }: {
  etiqueta: string; valor: string[]; onCambio: (v: string[]) => void; ayuda?: string;
}) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input id={id} className="entrada" defaultValue={valor.join(', ')} placeholder="Sepáralas con comas"
        onBlur={(e) => onCambio(e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} />
      <small>{ayuda ?? 'Sepáralas con comas.'}</small>
    </div>
  );
}

export function Imagen({ etiqueta, url, onCambio, subir, subiendo, redonda }: {
  etiqueta: string; url: string | null; onCambio: (v: string | null) => void;
  subir: (f: File) => Promise<string | null>; subiendo: boolean; redonda?: boolean;
}) {
  const archivo = useRef<HTMLInputElement>(null);
  const elegir = async (f: File | undefined) => {
    if (!f) return;
    const nueva = await subir(f);
    if (nueva) onCambio(nueva);
  };
  return (
    <div className="campo">
      <span className="titulo-campo">{etiqueta}</span>
      <div className="campo-imagen">
        <div className={`miniatura${redonda ? ' retrato' : ''}`}>{url ? <img src={url} alt="" /> : <IcoImagen tam={22} />}</div>
        <div className="campo-imagen-botones">
          <button type="button" className="btn chico" disabled={subiendo} onClick={() => archivo.current?.click()}>
            <IcoImagen tam={14} />{subiendo ? 'Subiendo…' : url ? 'Cambiar imagen' : 'Elegir imagen'}
          </button>
          {url && <button type="button" className="btn chico fantasma" onClick={() => onCambio(null)}>Quitar</button>}
          <small className="muted">JPG, PNG o WEBP.</small>
        </div>
        <input ref={archivo} type="file" accept="image/*" hidden onChange={(e) => { void elegir(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
    </div>
  );
}

export function Interruptor({ etiqueta, valor, onCambio }: { etiqueta: string; valor: boolean; onCambio: (v: boolean) => void }) {
  return (
    <label className="interruptor-fila">
      <input type="checkbox" checked={valor} onChange={(e) => onCambio(e.target.checked)} />
      <span className="interruptor" aria-hidden="true"><span /></span>
      {etiqueta}
    </label>
  );
}

/** Tarjeta de un elemento de lista con subir, bajar y quitar. */
export function Elemento({ titulo, n, total, onSubir, onBajar, onQuitar, children, abierto = true }: {
  titulo: string; n: number; total: number; onSubir: () => void; onBajar: () => void; onQuitar: () => void;
  children: ReactNode; abierto?: boolean;
}) {
  return (
    <details className="elemento tarjeta" open={abierto}>
      <summary>
        <span className="elemento-num mono">{String(n + 1).padStart(2, '0')}</span>
        <b>{titulo || 'Sin título'}</b>
        <span className="elemento-acciones" onClick={(e) => e.preventDefault()}>
          <button type="button" className="btn fantasma icono chico" disabled={n === 0} onClick={onSubir}
            data-tooltip="Subir" aria-label="Subir">↑</button>
          <button type="button" className="btn fantasma icono chico" disabled={n === total - 1} onClick={onBajar}
            data-tooltip="Bajar" aria-label="Bajar">↓</button>
          <button type="button" className="btn fantasma icono chico" onClick={onQuitar}
            data-tooltip="Quitar" aria-label="Quitar"><IcoCerrar tam={14} /></button>
        </span>
      </summary>
      <div className="elemento-cuerpo">{children}</div>
    </details>
  );
}

export function Grupo({ titulo, ayuda, children, accion }: { titulo: string; ayuda?: string; children: ReactNode; accion?: ReactNode }) {
  return (
    <section className="grupo-form">
      <div className="grupo-form-cab">
        <div><h3>{titulo}</h3>{ayuda && <p className="muted">{ayuda}</p>}</div>
        {accion}
      </div>
      {children}
    </section>
  );
}
