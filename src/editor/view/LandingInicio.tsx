import { NOMBRE_ESTADO, SECCIONES_LANDING } from '@editor/model/editor.model';
import { useLandingInicioViewModel } from '@editor/viewmodel/useLandingInicioViewModel';
import { formato } from '@shared/service/formato.service';
import { IcoEditor, IcoExterno } from '@shared/view/Iconos';

export function LandingInicio() {
  const vm = useLandingInicioViewModel();
  if (vm.error) return <div className="alerta">{vm.error}</div>;
  if (!vm.doc) return <p className="muted">Cargando tu landing…</p>;
  return (
    <div className="lista-posts">
      <div className="lista-cab">
        <div>
          <h2>Landing profesional</h2>
          <p className="muted">
            <span className={`pill ${vm.doc.estado}`}>{NOMBRE_ESTADO[vm.doc.estado]}</span> · editada {formato.relativo(vm.doc.actualizado)}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <a className="btn" href={`${vm.sitioUrl}/`} target="_blank" rel="noopener noreferrer"><IcoExterno tam={15} />Ver publicada</a>
          <button type="button" className="btn prim" onClick={() => vm.abrir()}><IcoEditor tam={16} />Abrir toda la página</button>
        </div>
      </div>
      <p className="etiqueta" style={{ margin: '4px 0 10px' }}>¿Qué parte quieres editar?</p>
      <div className="secciones-grid">
        {SECCIONES_LANDING.map((s, i) => (
          <button key={s.clave} type="button" className="tarjeta seccion-card" onClick={() => vm.abrir(s.clave)}>
            <span className="seccion-num mono">{String(i + 1).padStart(2, '0')}</span>
            <b>{s.nombre}</b>
            <small className="muted">{s.ayuda}</small>
            <span className={`chip ${vm.visible(s.clave) ? '' : 'oculta'}`}>{vm.visible(s.clave) ? 'Visible' : 'Oculta'}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
