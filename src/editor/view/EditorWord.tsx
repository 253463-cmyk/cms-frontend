import { NOMBRE_ESTADO, type Sitio } from '@editor/model/editor.model';
import { useDocumentoViewModel } from '@editor/viewmodel/useDocumentoViewModel';
import { Cinta } from '@editor/view/Cinta';
import { Inspector } from '@editor/view/Inspector';
import { formato } from '@shared/service/formato.service';
import { useTamano } from '@shared/viewmodel/useTamano';
import { IcoExterno, IcoInspector, IcoVolver } from '@shared/view/Iconos';

/** Ancho real con el que se dibuja la página: como en un monitor o un celular. */
const ANCHO_PAGINA = { escritorio: 1280, celular: 390 };

const TEXTO_GUARDADO = { guardado: 'Guardado', pendiente: 'Cambios sin guardar…', guardando: 'Guardando…', error: 'Error al guardar' };

export function EditorWord({ id, seccion, sitio }: { id: number; seccion?: string; sitio: Sitio }) {
  const vm = useDocumentoViewModel(id, seccion);
  const mesa = useTamano<HTMLDivElement>();
  // "100 %" = la página completa cabe a lo ancho del escritorio; el zoom la agranda o la achica desde ahí.
  const base = ANCHO_PAGINA[vm.vista];
  const ajuste = mesa.ancho ? Math.min(1, (mesa.ancho - 8) / base) : 1;
  const escala = ajuste * (vm.zoom / 100);
  const altoHoja = mesa.alto ? Math.max(400, (mesa.alto - 8) / escala) : 700;
  const alto = vm.vista === 'celular' ? Math.min(altoHoja - 20, 844) : altoHoja;
  if (vm.error) {
    return <div className="contenido"><div className="alerta">{vm.error} <a href={`#editor/${sitio}`}>Volver</a></div></div>;
  }
  const d = vm.doc;
  const esPost = d?.tipo === 'post';
  return (
    <div className="word">
      <div className="doc-barra">
        <a className="btn fantasma chico" href={`#editor/${sitio}`} data-tooltip={esPost ? 'Volver a tus entradas' : 'Volver a las secciones'}>
          <IcoVolver tam={16} />{esPost ? 'Entradas' : 'Secciones'}
        </a>
        <div className="doc-titulo">
          <b>{d ? (esPost ? d.titulo || 'Sin título' : 'Landing profesional') : 'Cargando…'}</b>
          {d && <span className={`pill ${d.estado}`}>{NOMBRE_ESTADO[d.estado]}</span>}
          <span className={`guardado g-${vm.guardado}`} role="status">{TEXTO_GUARDADO[vm.guardado]}</span>
        </div>
        <div className="doc-acciones">
          {!vm.inspector && <button type="button" className="btn fantasma icono" onClick={() => vm.setInspector(true)} aria-label="Mostrar panel" data-tooltip="Mostrar panel (Alt+I)"><IcoInspector /></button>}
          {d && d.estado !== 'borrador' && <a className="btn" href={vm.urlPublica} target="_blank" rel="noopener noreferrer"><IcoExterno tam={15} />Ver publicado</a>}
          <button type="button" className="btn prim" onClick={() => { void vm.publicar(); }} disabled={!vm.listo || vm.publicando || d?.estado === 'publicado'}
            data-tooltip={d?.estado === 'publicado' ? 'Ya está publicado lo que ves' : 'Publicar (Alt+P)'}>
            {vm.publicando ? 'Publicando…' : d?.estado === 'cambios_sin_publicar' ? 'Publicar cambios' : d?.estado === 'publicado' ? 'Publicado' : 'Publicar'}
          </button>
        </div>
      </div>
      <Cinta vm={vm} />
      <div className={`word-cuerpo ${vm.inspector ? 'con-inspector' : ''}`}>
        <div className="escritorio">
          <div className="mesa" ref={mesa.ref}>
          <div className="hoja-marco" style={{ width: (base + (vm.vista === 'celular' ? 20 : 0)) * escala, height: (alto + (vm.vista === 'celular' ? 20 : 0)) * escala }}>
          <div className={`hoja ${vm.vista}`} style={{ width: base, height: alto, transform: `scale(${escala})` }}>
            {!vm.listo && <div className="hoja-cargando">Preparando la página…</div>}
            <iframe ref={vm.marco} src={vm.urlLienzo} title={esPost ? 'Página de la entrada (editable)' : 'Landing (editable)'} />
          </div>
          </div>
          </div>
        </div>
        {vm.inspector && <Inspector vm={vm} />}
      </div>
      <footer className="barra-estado">
        <span>{esPost ? 'Blog' : 'Landing'}</span>
        {esPost && <span>{formato.numero(vm.palabras)} palabras</span>}
        {esPost && <span>{Math.max(1, Math.round(vm.palabras / 200))} min de lectura</span>}
        {!esPost && <span>{vm.secciones.filter((s) => s.visible).length} de {vm.secciones.length || 8} secciones visibles</span>}
        <span>{vm.vista === 'celular' ? 'Vista celular' : 'Vista escritorio'}</span>
        <span className="derecha">{vm.guardadoEn && `Última edición ${formato.relativo(vm.guardadoEn)}`}</span>
        <label className="zoom">
          <span className="mono">{vm.zoom}%</span>
          <input type="range" min={50} max={150} step={5} value={vm.zoom} onChange={(e) => vm.setZoom(Number(e.target.value))} aria-label="Zoom" />
        </label>
      </footer>
      <input ref={vm.selectorArchivo} type="file" accept="image/*" hidden onChange={(e) => { void vm.archivoElegido(e.target.files?.[0]); e.target.value = ''; }} />
    </div>
  );
}
