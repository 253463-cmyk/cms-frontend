import { useState } from 'react';

interface Props {
  error: string;
  enviando: boolean;
  onEntrar: (email: string, password: string) => void;
}

export function LoginView({ error, enviando, onEntrar }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  return (
    <main className="login">
      <section className="login-arte">
        <div className="marca" style={{ border: 0, padding: 0 }}>
          <span className="marca-logo">EE</span>
          <div><b>Eli Escobar</b><small>CMS Studio</small></div>
        </div>
        <div style={{ display: 'grid', gap: 14, position: 'relative', zIndex: 1 }}>
          <h1>Un solo lugar para tu blog y tu landing.</h1>
          <p>Escribe como en Word sobre la página real, revisa quién te visita y ajusta tus plantillas por capas.</p>
        </div>
        <div className="login-sitios"><span>Blog académico</span><span>Landing profesional</span><span>API REST</span></div>
      </section>
      <section className="login-form">
        <form onSubmit={(e) => { e.preventDefault(); onEntrar(email.trim(), password); }}>
          <div style={{ display: 'grid', gap: 6 }}>
            <h2>Iniciar sesión</h2>
            <p className="muted">Usa el correo y la contraseña de tu archivo <code>.env</code>.</p>
          </div>
          {error && <div className="alerta" role="alert">{error}</div>}
          <div className="campo">
            <label htmlFor="email">Correo</label>
            <input id="email" className="entrada" type="email" autoComplete="username" required autoFocus
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="pass">Contraseña</label>
            <input id="pass" className="entrada" type="password" autoComplete="current-password" required
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn prim" style={{ height: 40 }} disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
        </form>
      </section>
    </main>
  );
}
