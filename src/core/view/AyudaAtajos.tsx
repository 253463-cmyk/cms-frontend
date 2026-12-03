import { ATAJOS_GLOBALES } from '@core/model/app.model';
import { Modal } from '@shared/view/Modal';

export function AyudaAtajos({ onCerrar }: { onCerrar: () => void }) {
  const editor = [
    { teclas: ['Ctrl', 'S'], que: 'Guardar ahora' },
    { teclas: ['Alt', 'P'], que: 'Publicar' },
    { teclas: ['Ctrl', 'B / I / U'], que: 'Negrita, cursiva, subrayado' },
    { teclas: ['Alt', '0 / 2 / 3'], que: 'Texto normal, título, subtítulo' },
    { teclas: ['Alt', 'Q'], que: 'Cita' },
    { teclas: ['Alt', 'M'], que: 'Insertar imagen' },
    { teclas: ['Alt', 'I'], que: 'Mostrar u ocultar el panel derecho' },
    { teclas: ['Ctrl', 'Z / Y'], que: 'Deshacer y rehacer' },
  ];
  const fila = (a: { teclas: string[]; que: string }) => (
    <div key={a.que}><span>{a.que}</span><span>{a.teclas.map((t) => <kbd key={t}>{t}</kbd>)}</span></div>
  );
  return (
    <Modal titulo="Atajos de teclado" descripcion="Todo el CMS se puede usar sin mouse." ancho onCerrar={onCerrar}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 24 }}>
        <div><p className="etiqueta" style={{ marginBottom: 6 }}>En todo el CMS</p><div className="atajos">{ATAJOS_GLOBALES.map(fila)}</div></div>
        <div><p className="etiqueta" style={{ marginBottom: 6 }}>En el editor</p><div className="atajos">{editor.map(fila)}</div></div>
      </div>
    </Modal>
  );
}
