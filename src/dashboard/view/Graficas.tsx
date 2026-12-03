import { useRef, useState, type ReactNode } from 'react';
import { colorSitio, escalaY, type PuntoSerie, type SitioId } from '@dashboard/model/dashboard.model';
import { formato } from '@shared/service/formato.service';

interface Globo { x: number; y: number; contenido: ReactNode }

function GloboInfo({ g }: { g: Globo | null }) {
  if (!g) return null;
  return <div className="globo" style={{ left: g.x, top: g.y }}>{g.contenido}</div>;
}

/* ───────── Línea: visitas por día (o por hora con "1 día") ───────── */
export function LineaVisitas({ serie }: { serie: PuntoSerie[] }) {
  const caja = useRef<HTMLDivElement>(null);
  const [i, setI] = useState<number | null>(null);
  const W = 760, H = 230, iz = 40, de = 12, ar = 12, ab = 26;
  const ticks = escalaY(Math.max(...serie.map((s) => s.visitas), 0));
  const tope = ticks[ticks.length - 1] || 1;
  const n = Math.max(serie.length - 1, 1);
  const x = (k: number) => iz + (k * (W - iz - de)) / n;
  const y = (v: number) => ar + (1 - v / tope) * (H - ar - ab);
  const linea = serie.map((s, k) => `${k ? 'L' : 'M'}${x(k).toFixed(1)},${y(s.visitas).toFixed(1)}`).join('');
  const area = `${linea}L${x(serie.length - 1)},${y(0)}L${x(0)},${y(0)}Z`;
  const cadaCuanto = Math.ceil(serie.length / 8);

  const mover = (e: React.PointerEvent) => {
    const r = (e.currentTarget as SVGElement).getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setI(Math.max(0, Math.min(serie.length - 1, Math.round(((px - iz) / (W - iz - de)) * n))));
  };
  const punto = i !== null ? serie[i] : null;
  const ancho = caja.current?.clientWidth ?? W;

  return (
    <div className="grafica" ref={caja}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Visitas por fecha" onPointerMove={mover} onPointerLeave={() => setI(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={iz} x2={W - de} y1={y(t)} y2={y(t)} className="rejilla" />
            <text x={iz - 8} y={y(t) + 4} textAnchor="end" className="eje">{formato.numero(t)}</text>
          </g>
        ))}
        {serie.map((s, k) => (k % cadaCuanto === 0 || k === serie.length - 1) && (
          <text key={s.fecha} x={x(k)} y={H - 6} textAnchor="middle" className="eje">{formato.fechaCorta(s.fecha)}</text>
        ))}
        <path d={area} className="area" />
        <path d={linea} className="trazo" />
        {punto && i !== null && (
          <>
            <line x1={x(i)} x2={x(i)} y1={ar} y2={y(0)} className="cruz" />
            <circle cx={x(i)} cy={y(punto.visitas)} r={5} className="marca-punto" />
          </>
        )}
      </svg>
      <GloboInfo g={punto && i !== null ? {
        x: Math.min(ancho - 170, Math.max(0, (x(i) / W) * ancho - 80)), y: 0,
        contenido: <><b>{formato.fechaCorta(punto.fecha)}</b><span>{formato.numero(punto.visitas)} visitas</span><span>{formato.numero(punto.visitantes)} visitantes únicos</span></>,
      } : null} />
    </div>
  );
}

/* ───────── Barras horizontales: retención (min por visitante) ───────── */
export interface Barra { id: string; nombre: string; detalle: string; valor: number; sitio: SitioId }

export function BarrasRetencion({ barras }: { barras: Barra[] }) {
  const [activa, setActiva] = useState<string | null>(null);
  if (!barras.length) return <p className="muted vacio-chico">Aún no hay visitas con tiempo de lectura en este periodo.</p>;
  const max = Math.max(...barras.map((b) => b.valor), 0.1);
  const conVisitas = barras.filter((b) => b.valor > 0);
  const promedio = conVisitas.reduce((s, b) => s + b.valor, 0) / (conVisitas.length || 1);
  return (
    <div className="barras" role="list">
      {barras.map((b) => (
        <div key={b.id} role="listitem" className={`barra-fila ${activa && activa !== b.id ? 'atenua' : ''}`}
          onPointerEnter={() => setActiva(b.id)} onPointerLeave={() => setActiva(null)}
          data-tooltip={`${b.nombre}: ${formato.minutos(b.valor)} por visitante · ${b.detalle}`}>
          <div className="barra-nombre"><b>{b.nombre}</b><small>{b.detalle}</small></div>
          <div className="barra-pista">
            <span className="barra" style={{ width: `${(b.valor / max) * 100}%`, background: colorSitio(b.sitio) }} />
            <span className="promedio" style={{ left: `${(promedio / max) * 100}%` }} />
          </div>
          <span className="mono barra-valor">{formato.minutos(b.valor)}</span>
        </div>
      ))}
      <p className="nota-promedio"><span className="linea-prom" /> Promedio: {formato.minutos(promedio)}</p>
    </div>
  );
}

/* ───────── Pastel / dona: proporción de visitas por sitio ───────── */
export interface Rebanada { id: SitioId; nombre: string; valor: number }

export function Pastel({ datos, dona }: { datos: Rebanada[]; dona: boolean }) {
  const [activa, setActiva] = useState<SitioId | null>(null);
  const total = datos.reduce((s, d) => s + d.valor, 0);
  const R = 90, r = dona ? 56 : 0, C = 100;
  let angulo = -Math.PI / 2;
  const arco = (a0: number, a1: number) => {
    const g = a1 - a0 > Math.PI ? 1 : 0;
    const p = (rad: number, a: number) => `${C + rad * Math.cos(a)},${C + rad * Math.sin(a)}`;
    if (a1 - a0 >= Math.PI * 2 - 1e-6) a1 = a0 + Math.PI * 2 - 1e-4;
    return r
      ? `M${p(R, a0)}A${R},${R} 0 ${g} 1 ${p(R, a1)}L${p(r, a1)}A${r},${r} 0 ${g} 0 ${p(r, a0)}Z`
      : `M${C},${C}L${p(R, a0)}A${R},${R} 0 ${g} 1 ${p(R, a1)}Z`;
  };
  return (
    <div className="pastel">
      <svg viewBox="0 0 200 200" role="img" aria-label="Proporción de visitas por sitio">
        {total === 0 ? <circle cx={C} cy={C} r={R} className="pastel-vacio" /> : datos.map((d) => {
          if (!d.valor) return null;
          const a0 = angulo; angulo += (d.valor / total) * Math.PI * 2;
          return <path key={d.id} d={arco(a0, angulo)} fill={colorSitio(d.id)} className={`rebanada ${activa && activa !== d.id ? 'atenua' : ''}`}
            onPointerEnter={() => setActiva(d.id)} onPointerLeave={() => setActiva(null)}>
            <title>{`${d.nombre}: ${formato.numero(d.valor)} visitas (${((d.valor / total) * 100).toFixed(1)}%)`}</title>
          </path>;
        })}
        {dona && <text x={C} y={C - 2} textAnchor="middle" className="centro-num">{formato.numero(total)}</text>}
        {dona && <text x={C} y={C + 16} textAnchor="middle" className="eje">visitas</text>}
      </svg>
      <ul className="leyenda">
        {datos.map((d) => (
          <li key={d.id} className={activa === d.id ? 'activa' : ''} onPointerEnter={() => setActiva(d.id)} onPointerLeave={() => setActiva(null)}>
            <span className="punto" style={{ background: colorSitio(d.id) }} />
            <b>{d.nombre}</b>
            <span className="mono muted">{formato.numero(d.valor)}</span>
            <span className="mono">{total ? `${((d.valor / total) * 100).toFixed(1)}%` : '—'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
