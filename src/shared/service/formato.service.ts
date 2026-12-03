const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export const formato = {
  numero(n: number): string {
    return new Intl.NumberFormat('es-MX').format(n);
  },
  porcentaje(n: number | null | undefined, signo = true): string {
    if (n === null || n === undefined) return '—';
    return `${signo && n > 0 ? '+' : ''}${n.toFixed(Math.abs(n) < 10 && n % 1 !== 0 ? 1 : 0)}%`;
  },
  minutos(n: number): string {
    return `${n.toFixed(1)} min`;
  },
  fecha(iso: string | null | undefined): string {
    if (!iso) return '';
    const d = new Date(iso);
    return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
  },
  relativo(iso: string | null | undefined): string {
    if (!iso) return '';
    const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return 'hace un momento';
    if (s < 3600) return `hace ${Math.round(s / 60)} min`;
    if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
    return formato.fecha(iso);
  },
  fechaCorta(clave: string): string {
    if (/^\d{2}:00$/.test(clave)) return clave;
    const [, m, d] = clave.split('-').map(Number);
    return `${d}/${m}`;
  },
};
