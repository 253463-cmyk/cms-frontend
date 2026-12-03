import { useApp } from '@core/viewmodel/AppContexto';
import type { Sitio } from '@editor/model/editor.model';
import { esPestanaBlog, PESTANAS_BLOG, type PestanaBlog } from '@editor/model/perfil.model';
import { EditorWord } from '@editor/view/EditorWord';
import { LandingInicio } from '@editor/view/LandingInicio';
import { ListaPosts } from '@editor/view/ListaPosts';
import { PerfilEditor } from '@editor/view/PerfilEditor';
import { IcoBlog, IcoEditor, IcoLanding, IcoPanel } from '@shared/view/Iconos';
import './editor.css';

/**
 * #editor/blog · #editor/blog/:id · #editor/blog/(perfil|proyectos|trayectoria|sobre-mi)
 * #editor/landing · #editor/landing/:id[/seccion]
 */
function leerRuta(subruta: string) {
  const [sitio, id, seccion] = subruta.split('/');
  const pestana: PestanaBlog = sitio !== 'landing' && esPestanaBlog(id) ? id : 'entradas';
  return { sitio: (sitio === 'landing' ? 'landing' : 'blog') as Sitio, id: Number(id) || null, seccion: seccion || undefined, pestana };
}

export function EditorView({ onMenu }: { onMenu: () => void }) {
  const app = useApp();
  const ruta = leerRuta(app.subruta);
  const cambiar = (s: Sitio) => { if (s !== ruta.sitio || ruta.id) app.ir('editor', s); };

  return (
    <>
      <header className="barra-sup">
        <button type="button" className="btn fantasma icono" onClick={onMenu} data-tooltip="Mostrar u ocultar menú (Alt+B)" aria-label="Menú"><IcoPanel /></button>
        <h1><span className="icono-mod"><IcoEditor tam={17} /></span>Editor</h1>
        <span className="separa" />
        <span className="muted pregunta-sitio">¿Qué quieres editar?</span>
        <div className="segmentado grande selector-sitio" role="group" aria-label="Sitio a editar">
          <button type="button" aria-pressed={ruta.sitio === 'blog'} onClick={() => cambiar('blog')} data-tooltip="Entradas, foto, cuatrimestre, proyectos, trayectoria y sobre mí">
            <IcoBlog tam={16} /> Blog
          </button>
          <button type="button" aria-pressed={ruta.sitio === 'landing'} onClick={() => cambiar('landing')} data-tooltip="Tu página de presentación profesional">
            <IcoLanding tam={16} /> Landing
          </button>
        </div>
      </header>
      {ruta.sitio === 'blog' && !ruta.id && (
        <nav className="pestanas-blog" aria-label="Qué editar del blog">
          {PESTANAS_BLOG.map((p) => (
            <a key={p.id} href={`#editor/blog${p.id === 'entradas' ? '' : `/${p.id}`}`} aria-current={ruta.pestana === p.id ? 'page' : undefined}
              data-tooltip={p.ayuda}>{p.nombre}</a>
          ))}
        </nav>
      )}
      {ruta.id ? (
        <EditorWord key={`${ruta.id}`} id={ruta.id} seccion={ruta.seccion} sitio={ruta.sitio} />
      ) : ruta.sitio === 'landing' ? (
        <div className="contenido"><LandingInicio /></div>
      ) : ruta.pestana !== 'entradas' ? (
        <PerfilEditor key={ruta.pestana} pestana={ruta.pestana} />
      ) : (
        <div className="contenido"><ListaPosts /></div>
      )}
    </>
  );
}
