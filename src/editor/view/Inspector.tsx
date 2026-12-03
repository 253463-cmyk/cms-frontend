import { useEffect, useState } from 'react';
import { NOMBRE_ESTADO, SECCIONES_LANDING, separarEtiquetas, TIPOS_ARTICULO } from '@editor/model/editor.model';
import type { useDocumentoViewModel } from '@editor/viewmodel/useDocumentoViewModel';
import { formato } from '@shared/service/formato.service';
import { IcoCerrar, IcoImagen, IcoOjo } from '@shared/view/Iconos';

type VM = ReturnType<typeof useDocumentoViewModel>;

export function Inspector({ vm }: { vm: VM }) {
  const d = vm.doc;
  const m = vm.meta;
  const [etiquetas, setEtiquetas] = useState('');
  useEffect(() => { if (m) setEtiquetas(m.etiquetas.join(', ')); }, [d?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d || !m) return null;
  const esPost = d.tipo === 'post';
  return (
    <aside className="inspector" aria-label="Panel del documento">
      <div className="insp-cab">
        <b>{esPost ? 'Publicación' : 'Landing'}</b>
        <button type="button" className="btn fantasma icono chico" onClick={() => vm.setInspector(false)} aria-label="Cerrar panel" data-tooltip="Cerrar panel (Alt+I)"><IcoCerrar tam={15} /></button>
      </div>

      <section className="insp-sec">
        <dl className="insp-datos">
          <div><dt>Estado</dt><dd><span className={`pill ${d.estado}`}>{NOMBRE_ESTADO[d.estado]}</span></dd></div>
          {d.publicado_en && <div><dt>Publicado</dt><dd>{formato.fecha(d.publicado_en)}</dd></div>}
          <div><dt>Plantilla</dt><dd>{vm.plantilla?.nombre ?? '—'}</dd></div>
        </dl>
      </section>

      {esPost ? (
        <section className="insp-sec">
          <h3>Datos de la entrada</h3>
          <div className="campo">
            <label htmlFor="i-slug">Dirección (slug)</label>
            <input id="i-slug" className="entrada mono" value={m.slug} maxLength={90}
              onChange={(e) => vm.cambiarMeta({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') })} />
            <small>/blog/{m.slug || '…'}</small>
          </div>
          <div className="campo">
            <label htmlFor="i-tipo">Tipo de artículo</label>
            <select id="i-tipo" className="entrada" value={m.tipo_articulo}
              onChange={(e) => { void vm.cambiarDiseno({ tipo_articulo: e.target.value as typeof m.tipo_articulo }); }}>
              <option value="">Sin tipo</option>
              {TIPOS_ARTICULO.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="i-etq">Etiquetas</label>
            <input id="i-etq" className="entrada" value={etiquetas} placeholder="Docker, Redes, Python"
              onChange={(e) => { setEtiquetas(e.target.value); vm.cambiarMeta({ etiquetas: separarEtiquetas(e.target.value) }); }} />
            <small>Sepáralas con comas. El cuatrimestre se escribe en la página, bajo el título.</small>
          </div>
          <div className="campo">
            <span className="titulo-campo">Portada</span>
            {m.portada ? (
              <div className="portada-mini">
                <img src={m.portada} alt="" />
                <div>
                  <button type="button" className="btn chico" onClick={vm.cmd.portada}>Cambiar</button>
                  <button type="button" className="btn chico peligro" onClick={() => vm.cambiarMeta({ portada: '' })}>Quitar</button>
                </div>
              </div>
            ) : (
              <button type="button" className="btn" onClick={vm.cmd.portada}><IcoImagen tam={16} />Elegir imagen de portada</button>
            )}
          </div>
        </section>
      ) : (
        <section className="insp-sec">
          <h3>Secciones</h3>
          <p className="muted chica">Clic en el nombre para ir a ella. Las ocultas no se borran.</p>
          <ul className="lista-secciones">
            {SECCIONES_LANDING.map((s) => {
              const v = vm.secciones.find((x) => x.clave === s.clave)?.visible ?? true;
              return (
                <li key={s.clave} className={v ? '' : 'oculta'}>
                  <button type="button" className="ir" onClick={() => vm.cmd.seccion(s.clave)}>{s.nombre}</button>
                  {s.ocultable ? (
                    <label className="interruptor" data-tooltip={v ? 'Ocultar en el sitio' : 'Mostrar en el sitio'}>
                      <input type="checkbox" checked={v} onChange={(e) => vm.cmd.visibilidad(s.clave, e.target.checked)} aria-label={`Mostrar ${s.nombre}`} />
                      <span />
                    </label>
                  ) : <IcoOjo tam={15} className="muted" />}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="insp-sec">
        <h3>Versiones</h3>
        <div className="insp-botones">
          <button type="button" className="btn" disabled={d.estado !== 'cambios_sin_publicar'} onClick={() => { void vm.descartar(); }}
            data-tooltip="Vuelve a lo que está publicado">Descartar cambios</button>
          {esPost && <button type="button" className="btn" disabled={d.estado === 'borrador'} onClick={() => { void vm.despublicar(); }}>Despublicar</button>}
          {esPost && <button type="button" className="btn peligro" onClick={() => { void vm.aPapelera(); }}>Mover a la papelera</button>}
        </div>
      </section>
    </aside>
  );
}
