import {
  cambiar, esPestanaBlog, marcarActual, marcarDestacado, mover, normalizarPerfil, nuevaEtapa, nuevoProyecto, quitar, separarComas,
} from '../src/editor/model/perfil.model';
import { describe, expect, it } from 'vitest';
import { aCsv, escalaY, filtrarRanking, type FilaRanking, type Panel } from '../src/dashboard/model/dashboard.model';
import { contarPalabras, estiloDeFormatos, minutosLectura, separarEtiquetas } from '../src/editor/model/editor.model';
import { conRegla, cuantos, resolverBloque, resolverCapa2, resolverToken, type DefTipo, type Reglas } from '../src/templates/model/plantillas.model';
import { moduloDeHash } from '../src/core/model/app.model';

const tipo: DefTipo = {
  nombre: 'Artículo', sitio: 'blog',
  capa1: { nombre: 'Sitio', tokens: { acento: '#a3305f', texto: '#111111', fuente_texto: 'Georgia' } },
  capa2: { nombre: 'Tipo', tokens: ['acento'], elementos: { proyecto: { nombre: 'Proyecto' }, materia: { nombre: 'Materia' } } },
  capa3: {
    nombre: 'Bloques',
    bloques: { cita: { nombre: 'Cita', fijo: false, base: { cursiva: true }, hereda: { borde_color: 'acento', color: 'texto' }, selectores: ['blockquote'] } },
  },
  presets: { editorial: { nombre: 'Editorial', descripcion: '', tokens: {} }, minimal: { nombre: 'Minimal', descripcion: '', tokens: { acento: '#000000' } } },
};
const reglas = (): Reglas => ({ sitio: { acento: '#a3305f', texto: '#111111', fuente_texto: 'Georgia' }, tipos: { proyecto: { acento: '#3b5b9a' } }, bloques: {} });

describe('cascada de plantillas (3 capas)', () => {
  it('capa 3 hereda de la capa 2 del tipo que se ve y, si no, de la capa 1', () => {
    expect(resolverBloque(tipo, reglas(), 'cita', 'borde_color', 'proyecto')).toMatchObject({ valor: '#3b5b9a', origen: 'Capa 2 · Proyecto' });
    expect(resolverBloque(tipo, reglas(), 'cita', 'borde_color', 'materia')).toMatchObject({ valor: '#a3305f', origen: 'Capa 1 · Sitio' });
    expect(resolverBloque(tipo, reglas(), 'cita', 'borde_color', null).valor).toBe('#a3305f');
  });
  it('la base del bloque gana a lo heredado y el ajuste del bloque gana a todo', () => {
    expect(resolverBloque(tipo, reglas(), 'cita', 'cursiva', null)).toMatchObject({ valor: true, origen: 'Base del bloque', propio: false });
    const r = conRegla(reglas(), { capa: 3, bloque: 'cita' }, 'borde_color', '#ff0000');
    expect(resolverBloque(tipo, r, 'cita', 'borde_color', 'proyecto')).toMatchObject({ valor: '#ff0000', propio: true });
  });
  it('sin valor en ninguna capa queda el diseño original', () => {
    expect(resolverBloque(tipo, reglas(), 'cita', 'tamano', null)).toMatchObject({ valor: null, origen: 'Diseño original' });
  });
  it('capa 2 hereda de la capa 1 y quitar el ajuste vuelve a heredar', () => {
    expect(resolverCapa2(reglas(), 'materia', 'acento')).toMatchObject({ valor: '#a3305f', propio: false });
    const r = conRegla(reglas(), { capa: 2, elem: 'proyecto' }, 'acento', null);
    expect(r.tipos.proyecto).toBeUndefined();
    expect(resolverCapa2(r, 'proyecto', 'acento').propio).toBe(false);
  });
  it('capa 1 cuenta como ajuste lo que difiere del preset', () => {
    const r = reglas();
    expect(resolverToken(tipo, r, 'editorial', 'acento').propio).toBe(false);
    expect(resolverToken(tipo, r, 'minimal', 'acento').propio).toBe(true);
    expect(cuantos(r, { capa: 1 }, tipo, 'minimal')).toBe(1);
    expect(cuantos(r, { capa: 2, elem: 'proyecto' }, tipo, 'editorial')).toBe(1);
  });
  it('conRegla no modifica las reglas originales', () => {
    const r = reglas();
    conRegla(r, { capa: 3, bloque: 'cita' }, 'tamano', 20);
    expect(r.bloques).toEqual({});
  });
});

describe('editor', () => {
  it('cuenta palabras con acentos y guiones', () => {
    expect(contarPalabras([{ insert: 'Hola, ¿qué tal? Esto es auto-evaluación.\n' }, { insert: { image: 'x' } }], 'Título del post')).toBe(9);
    expect(minutosLectura(0)).toBe(1);
    expect(minutosLectura(450)).toBe(2);
  });
  it('separa etiquetas sin vacías ni repetidas', () => {
    expect(separarEtiquetas('Docker, docker , ,Linux,')).toEqual(['Docker', 'Linux']);
  });
  it('reconoce el estilo del párrafo', () => {
    expect(estiloDeFormatos({ header: 2 })).toBe('subtitulo');
    expect(estiloDeFormatos({ blockquote: true })).toBe('cita');
    expect(estiloDeFormatos({})).toBe('parrafo');
  });
});

describe('dashboard y navegación', () => {
  const fila = (titulo: string, visitas: number): FilaRanking => ({
    id: titulo, documento_id: null, titulo, categoria: 'Materia: Redes', ruta: '/', visitas, visitantes: 1, retencion: 2, tendencia: null, sitio: 'blog', sitio_nombre: 'Blog',
  });
  it('filtra el ranking por texto y limita el top', () => {
    const filas = [fila('Docker', 9), fila('Figma, "diseño"', 5), fila('Redes', 1)];
    expect(filtrarRanking(filas, 'redes', 10).map((f) => f.titulo)).toEqual(['Docker', 'Figma, "diseño"', 'Redes']);
    expect(filtrarRanking(filas, 'dock', 10)).toHaveLength(1);
    expect(filtrarRanking(filas, '', 2)).toHaveLength(2);
  });
  it('el CSV escapa comas y comillas e incluye BOM', () => {
    const panel = { ranking: [fila('Figma, "diseño"', 5)], serie: [{ fecha: '2026-11-28', visitas: 3, visitantes: 2 }] } as unknown as Panel;
    const csv = aCsv(panel);
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv).toContain('"Figma, ""diseño"""');
    expect(csv).toContain('2026-11-28,3,2');
  });
  it('la escala del eje Y es redonda', () => {
    expect(escalaY(63)).toEqual([0, 20, 40, 60, 80]);
    expect(escalaY(0)).toEqual([0, 1, 2, 3, 4]);
  });
  it('el #hash elige el módulo', () => {
    expect(moduloDeHash('#editor/blog/3')).toBe('editor');
    expect(moduloDeHash('#plantillas/2')).toBe('plantillas');
    expect(moduloDeHash('')).toBe('dashboard');
    expect(moduloDeHash('#nada')).toBe('dashboard');
  });
});

describe('perfil del blog', () => {
  it('completa datos incompletos sin tronar', () => {
    const p = normalizarPerfil({ perfil: { nombre: 'Eli' } as never });
    expect(p.perfil.nombre).toBe('Eli');
    expect(p.perfil.foto).toBeNull();
    expect(p.proyectos).toEqual([]);
    expect(p.sobre_mi.habilidades).toEqual([]);
  });
  it('mueve, quita y cambia elementos sin mutar la lista', () => {
    const l = ['a', 'b', 'c'];
    expect(mover(l, 0, 1)).toEqual(['b', 'a', 'c']);
    expect(mover(l, 0, -1)).toBe(l);
    expect(quitar(l, 1)).toEqual(['a', 'c']);
    expect(cambiar(l, 2, 'z')).toEqual(['a', 'b', 'z']);
    expect(l).toEqual(['a', 'b', 'c']);
  });
  it('solo una etapa es la actual y solo un proyecto es destacado', () => {
    const t = [nuevaEtapa(1), { ...nuevaEtapa(2), actual: true }, nuevaEtapa(3)];
    expect(marcarActual(t, 2).map((e) => e.actual)).toEqual([false, false, true]);
    const p = [{ ...nuevoProyecto(), destacado: true }, nuevoProyecto()];
    expect(marcarDestacado(p, 1).map((x) => x.destacado)).toEqual([false, true]);
    expect(separarComas(' React, ,Java ,')).toEqual(['React', 'Java']);
  });
  it('reconoce las pestañas del blog', () => {
    expect(esPestanaBlog('sobre-mi')).toBe(true);
    expect(esPestanaBlog('12')).toBe(false);
  });
});
