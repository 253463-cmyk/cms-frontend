import type { ReactNode } from 'react';
import { MODULOS, type Modulo, type Tema, type Usuario } from '@core/model/app.model';
import { IcoCapas, IcoDashboard, IcoEditor, IcoSalir, IcoTeclado, IcoTema } from '@shared/view/Iconos';

const ICONOS: Record<Modulo, typeof IcoDashboard> = { dashboard: IcoDashboard, editor: IcoEditor, plantillas: IcoCapas };

interface Props {
  usuario: Usuario;
  modulo: Modulo;
  tema: Tema;
  menuCerrado: boolean;
  onTema: () => void;
  onSalir: () => void;
  onAtajos: () => void;
  children: ReactNode;
}

export function AppShell({ usuario, modulo, tema, menuCerrado, onTema, onSalir, onAtajos, children }: Props) {
  return (
    <div className={`app ${menuCerrado ? 'cerrado' : ''}`}>
      <aside className="lateral" aria-label="Menú principal">
        <div className="marca">
          <span className="marca-logo">EE</span>
          <div className="ocultable"><b>Eli Escobar</b><small>CMS Studio</small></div>
        </div>
        <nav>
          <span className="seccion ocultable">Módulos</span>
          {MODULOS.map((m) => {
            const Ico = ICONOS[m.id];
            return (
              <a key={m.id} href={`#${m.id}`} className="nav-btn" aria-current={modulo === m.id ? 'page' : undefined}
                data-tooltip={`${m.ayuda} · G luego ${m.tecla}`} aria-label={m.nombre}>
                <Ico /><span className="ocultable">{m.nombre}</span><kbd className="ocultable">G {m.tecla}</kbd>
              </a>
            );
          })}
        </nav>
        <div className="lateral-pie">
          <button type="button" className="nav-btn" onClick={onAtajos} data-tooltip="Atajos de teclado (?)" aria-label="Atajos de teclado">
            <IcoTeclado /><span className="ocultable">Atajos</span><kbd className="ocultable">?</kbd>
          </button>
          <button type="button" className="nav-btn" onClick={onTema} data-tooltip="Cambiar tema (Alt+T)" aria-label="Cambiar tema">
            <IcoTema /><span className="ocultable">Tema {tema === 'oscuro' ? 'oscuro' : 'claro'}</span>
          </button>
          <div className="quien">
            <span className="quien-ava">{usuario.nombre.slice(0, 1).toUpperCase()}</span>
            <div className="ocultable"><b>{usuario.nombre}</b><small>{usuario.email}</small></div>
          </div>
          <button type="button" className="nav-btn" onClick={onSalir} data-tooltip="Cerrar sesión" aria-label="Cerrar sesión">
            <IcoSalir /><span className="ocultable">Cerrar sesión</span>
          </button>
        </div>
      </aside>
      <div className="zona">{children}</div>
    </div>
  );
}
