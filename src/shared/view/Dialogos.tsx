import { useState } from 'react';
import type { Confirmacion, PeticionTexto } from '@shared/model/shared.model';
import { Modal } from '@shared/view/Modal';

export function DialogoConfirmar({ c }: { c: Confirmacion }) {
  return (
    <Modal titulo="Confirmar" onCerrar={() => c.resolver(false)}
      pie={<>
        <button type="button" className="btn" onClick={() => c.resolver(false)}>Cancelar</button>
        <button type="button" className={`btn prim ${c.peligro ? 'peligro' : ''}`} onClick={() => c.resolver(true)}>{c.boton}</button>
      </>}>
      <p>{c.texto}</p>
    </Modal>
  );
}

export function DialogoTexto({ p }: { p: PeticionTexto }) {
  const [valor, setValor] = useState(p.valor);
  return (
    <Modal titulo={p.titulo} onCerrar={() => p.resolver(null)}>
      <form style={{ display: 'grid', gap: 14 }} onSubmit={(e) => { e.preventDefault(); p.resolver(valor.trim()); }}>
        <div className="campo">
          <input className="entrada" value={valor} onChange={(e) => setValor(e.target.value)} aria-label={p.titulo} />
          {p.ayuda && <small>{p.ayuda}</small>}
        </div>
        <div className="modal-pie">
          <button type="button" className="btn" onClick={() => p.resolver(null)}>Cancelar</button>
          <button type="submit" className="btn prim">Aceptar</button>
        </div>
      </form>
    </Modal>
  );
}
