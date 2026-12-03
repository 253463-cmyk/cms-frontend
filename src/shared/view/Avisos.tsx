import type { Toast } from '@shared/model/shared.model';

export function PilaAvisos({ avisos, onCerrar }: { avisos: Toast[]; onCerrar: (id: string) => void }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {avisos.map((t) => (
        <div key={t.id} className={`toast ${t.error ? 'error' : ''}`}>
          <span>{t.texto}</span>
          {t.accion?.href && (
            <a href={t.accion.href} target="_blank" rel="noopener noreferrer">{t.accion.texto}</a>
          )}
          {t.accion?.alHacer && (
            <button type="button" onClick={() => { t.accion?.alHacer?.(); onCerrar(t.id); }}>{t.accion.texto}</button>
          )}
        </div>
      ))}
    </div>
  );
}
