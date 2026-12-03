import { useState } from 'react';
import { NOMBRE_TIPO, type Esquema, type Plantilla, type TipoPlantilla } from '@templates/model/plantillas.model';
import { Modal } from '@shared/view/Modal';

interface Props {
  esquema: Esquema;
  plantillas: Plantilla[];
  onCrear: (d: { nombre: string; tipo: TipoPlantilla; preset: string; descripcion: string; basada_en: number | null }) => void;
  onCerrar: () => void;
}

export function NuevaPlantilla({ esquema, plantillas, onCrear, onCerrar }: Props) {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tipo, setTipo] = useState<TipoPlantilla>('articulo');
  const [preset, setPreset] = useState(Object.keys(esquema.tipos.articulo.presets)[0]);
  const [basada, setBasada] = useState<number | null>(null);
  const presets = esquema.tipos[tipo].presets;
  const cambiarTipo = (t: TipoPlantilla) => { setTipo(t); setPreset(Object.keys(esquema.tipos[t].presets)[0]); setBasada(null); };
  return (
    <Modal titulo="Nueva plantilla" descripcion="Elige un punto de partida; después ajustas cada capa." ancho onCerrar={onCerrar}>
      <form className="nuevo-post" onSubmit={(e) => { e.preventDefault(); if (nombre.trim()) onCrear({ nombre: nombre.trim(), tipo, preset, descripcion, basada_en: basada }); }}>
        <div className="fila-campos">
          <div className="campo">
            <label htmlFor="np-nombre">Nombre</label>
            <input id="np-nombre" className="entrada" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} required placeholder="Ej. Blog oscuro para proyectos" />
          </div>
          <div className="campo">
            <span className="titulo-campo">Para</span>
            <div className="segmentado">
              {(['articulo', 'landing'] as TipoPlantilla[]).map((t) => <button key={t} type="button" aria-pressed={tipo === t} onClick={() => cambiarTipo(t)}>{NOMBRE_TIPO[t]}</button>)}
            </div>
          </div>
        </div>
        <div className="campo">
          <label htmlFor="np-desc">Descripción (opcional)</label>
          <input id="np-desc" className="entrada" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={200} />
        </div>
        <fieldset className="opciones">
          <legend className="titulo-campo">Estilo base (preset)</legend>
          {Object.entries(presets).map(([k, p]) => (
            <label key={k} className={`opcion ${preset === k && basada === null ? 'elegida' : ''}`}>
              <input type="radio" name="preset" checked={preset === k && basada === null} onChange={() => { setPreset(k); setBasada(null); }} />
              <span className="muestras-color">
                {['acento', 'rojo', 'fondo', 'crema', 'texto', 'cafe'].map((t) => {
                  const v = p.tokens[t] ?? esquema.tipos[tipo].capa1.tokens[t];
                  return v ? <i key={t} style={{ background: String(v) }} /> : null;
                })}
              </span>
              <b>{p.nombre}</b><small>{p.descripcion}</small>
            </label>
          ))}
        </fieldset>
        {plantillas.some((p) => p.tipo === tipo) && (
          <div className="campo">
            <label htmlFor="np-base">…o copiar los ajustes de una plantilla tuya</label>
            <select id="np-base" className="entrada" value={basada ?? ''} onChange={(e) => setBasada(e.target.value ? Number(e.target.value) : null)}>
              <option value="">No, empezar desde el preset</option>
              {plantillas.filter((p) => p.tipo === tipo).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </div>
        )}
        <div className="modal-pie">
          <button type="button" className="btn" onClick={onCerrar}>Cancelar</button>
          <button type="submit" className="btn prim" disabled={!nombre.trim()}>Crear y editar</button>
        </div>
      </form>
    </Modal>
  );
}
