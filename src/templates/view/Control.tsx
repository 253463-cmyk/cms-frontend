import { mostrarValor, type DefPropiedad, type Resuelto, type Valor } from '@templates/model/plantillas.model';
import { IcoRestaurar } from '@shared/view/Iconos';

interface Props {
  clave: string;
  def: DefPropiedad;
  r: Resuelto;
  fuentes: string[];
  /** En la capa 1 no se "quita" un valor: se vuelve al del preset. */
  textoReset: string;
  onCambiar: (v: Valor) => void;
  onReset: () => void;
}

/** Una propiedad: su control, el valor que hereda y de dónde viene. */
export function Control({ clave, def, r, fuentes, textoReset, onCambiar, onReset }: Props) {
  const id = `p-${clave}`;
  const v = r.valor;
  let control;
  if (def.tipo === 'color') {
    const hex = typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : '#000000';
    control = (
      <div className="ctl-color">
        <input type="color" value={hex} onChange={(e) => onCambiar(e.target.value)} aria-label={def.etiqueta} />
        <input id={id} className="entrada mono" value={typeof v === 'string' ? v : ''} placeholder="—" maxLength={7}
          onChange={(e) => { if (/^#[0-9a-f]{6}$/i.test(e.target.value)) onCambiar(e.target.value); }} />
      </div>
    );
  } else if (def.tipo === 'numero') {
    const n = typeof v === 'number' ? v : Number(def.min ?? 0);
    control = (
      <div className="ctl-numero">
        <input type="range" min={def.min} max={def.max} step={def.paso ?? 1} value={n} onChange={(e) => onCambiar(Number(e.target.value))} aria-label={def.etiqueta} />
        <input id={id} className="entrada mono" type="number" min={def.min} max={def.max} step={def.paso ?? 1} value={typeof v === 'number' ? v : ''} placeholder="—"
          onChange={(e) => { if (e.target.value !== '') onCambiar(Number(e.target.value)); }} />
        {def.unidad && <span className="muted unidad">{def.unidad}</span>}
      </div>
    );
  } else if (def.tipo === 'fuente') {
    control = (
      <select id={id} className="entrada" value={typeof v === 'string' ? v : ''} onChange={(e) => onCambiar(e.target.value)} style={{ fontFamily: typeof v === 'string' ? v : undefined }}>
        {v === null && <option value="">— (original)</option>}
        {fuentes.map((f) => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
      </select>
    );
  } else if (def.tipo === 'opciones') {
    control = (
      <div className="segmentado chico" role="group" aria-label={def.etiqueta}>
        {def.opciones?.map(([k, n]) => <button key={k} type="button" aria-pressed={String(v) === k} onClick={() => onCambiar(k)}>{n}</button>)}
      </div>
    );
  } else {
    control = (
      <label className="interruptor">
        <input id={id} type="checkbox" checked={v === true} onChange={(e) => onCambiar(e.target.checked)} />
        <span />
      </label>
    );
  }
  return (
    <div className={`propiedad ${r.propio ? 'propia' : ''}`}>
      <div className="prop-cab">
        <label htmlFor={id}>{def.etiqueta}</label>
        {r.propio ? (
          <button type="button" className="btn fantasma chico" onClick={onReset} data-tooltip={textoReset}><IcoRestaurar tam={13} />Quitar ajuste</button>
        ) : (
          <span className="origen" data-tooltip="De dónde sale este valor">{r.origen}{v !== null && ` · ${mostrarValor(v, def)}`}</span>
        )}
      </div>
      {control}
    </div>
  );
}
