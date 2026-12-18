import { describe, expect, it } from 'vitest';
import { normalizeProfileLinks, safeUrl, withHttps } from './links.js';

describe('safeUrl', () => {
  it('no deja pasar javascript:', () => {
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl('  JavaScript:alert(1)')).toBeUndefined();
  });

  it('deja pasar https: y mailto:', () => {
    expect(safeUrl('https://www.linkedin.com/in/ejemplo')).toBe('https://www.linkedin.com/in/ejemplo');
    expect(safeUrl('mailto:junta@startuc3m.es')).toBe('mailto:junta@startuc3m.es');
  });

  it('no deja pasar un texto sin protocolo ni nada que no sea texto', () => {
    expect(safeUrl('linkedin.com/in/ejemplo')).toBeUndefined();
    expect(safeUrl('http://tuweb.com')).toBeUndefined();
    expect(safeUrl('')).toBeUndefined();
    expect(safeUrl(null)).toBeUndefined();
  });
});

describe('normalizeProfileLinks', () => {
  it('añade https:// a lo que se escribe sin él', () => {
    expect(withHttps('linkedin.com/in/x')).toBe('https://linkedin.com/in/x');
    expect(withHttps('tuweb.com')).toBe('https://tuweb.com');
    expect(withHttps('http://tuweb.com')).toBe('https://tuweb.com');
    expect(withHttps('www.LinkedIn.com/in/X')).toBe('https://www.linkedin.com/in/X');
    const { values, errors } = normalizeProfileLinks({ linkedin: 'linkedin.com/in/x', web: 'tuweb.com', other: 'github.com/yo', instagram: '@alvaro.cp' });
    expect(values).toEqual({ linkedin: 'https://linkedin.com/in/x', web: 'https://tuweb.com', other: 'https://github.com/yo', instagram: 'alvaro.cp' });
    expect(errors).toEqual({});
  });

  it('el vacío vale: es no tener enlace', () => {
    expect(normalizeProfileLinks({ linkedin: '', instagram: '  ', web: '' }).errors).toEqual({});
  });

  it('marca el error en el campo que sigue sin valer', () => {
    const { errors } = normalizeProfileLinks({ linkedin: 'twitter.com/x', web: 'javascript:alert(1)', instagram: 'no vale con espacios' });
    expect(Object.keys(errors).sort()).toEqual(['instagram', 'linkedin', 'web']);
    expect(errors.linkedin).toMatch(/^LinkedIn:/);
  });
});
