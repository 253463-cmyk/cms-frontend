import { useState } from 'react';
import { TIPOS_ARTICULO, type PlantillaBreve, type TipoArticulo } from '@editor/model/editor.model';
import { Modal } from '@shared/view/Modal';

interface Props {
  plantillas: PlantillaBreve[];
  onCrear: (titulo: string, tipo: TipoArticulo, plantilla: number | null) => void;
  onCerrar: () => void;
}

export function NuevoPost({ plantillas, onCrear, onCerrar }: Props) {
  const [titulo, setTitulo] = useState('');
  const [tipo, setTipo] = useState<TipoArticulo>('proyecto');
  const [plantilla, setPlantilla] = useState<number | null>(plantillas[0]?.id ?? null);
  return (
    <Modal titulo="Nueva entrada del blog" descripcion="Después podrás cambiar todo esto desde la pestaña Diseño." ancho onCerrar={onCerrar}>
      <form className="nuevo-post" onSubmit={(e) => { e.preventDefault(); if (titulo.trim()) onCrear(titulo.trim(), tipo, plantilla); }}>
        <div className="campo">
          <label htmlFor="np-titulo">Título</label>
          <input id="np-titulo" className="entrada" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={160}
            placeholder="Ej. Mi práctica de Docker en x86 y ARM" required />
        </div>
        <fieldset className="opciones">
          <legend className="titulo-campo">¿Qué tipo de entrada es?</legend>
          {TIPOS_ARTICULO.map((t) => (
            <label key={t.id} className={`opcion ${tipo === t.id ? 'elegida' : ''}`}>
              <input type="radio" name="tipo" value={t.id} checked={tipo === t.id} onChange={() => setTipo(t.id)} />
              <b>{t.nombre}</b><small>{t.ayuda}</small>
            </label>
          ))}
        </fieldset>
        <fieldset className="opciones">
          <legend className="titulo-campo">Plantilla</legend>
          {plantillas.map((p) => (
            <label key={p.id} className={`opcion ${plantilla === p.id ? 'elegida' : ''}`}>
              <input type="radio" name="plantilla" checked={plantilla === p.id} onChange={() => setPlantilla(p.id)} />
              <b>{p.nombre}</b><small>{p.descripcion || `Estilo ${p.preset}`}</small>
            </label>
          ))}
        </fieldset>
        <div className="modal-pie">
          <button type="button" className="btn" onClick={onCerrar}>Cancelar</button>
          <button type="submit" className="btn prim" disabled={!titulo.trim()}>Crear y empezar a escribir</button>
        </div>
      </form>
    </Modal>
  );
}
