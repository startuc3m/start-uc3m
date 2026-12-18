import { createDemoApi } from './api.js';

const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};
const make = (storage = memory()) => createDemoApi({ storage, wait: async () => {} });

describe('api de la demo', () => {
  it('devuelve tu perfil con nivel y sellos', async () => {
    const { api } = make();
    const { me } = await api('me');
    expect(me.name).toBe('Álvaro Carpintero');
    expect(me.level.n).toBe(2);
    expect(me.stampList).toHaveLength(5);
  });

  it('marca y desmarca «Me interesa» y lo guarda entre recargas', async () => {
    const storage = memory();
    const { api } = make(storage);
    const before = (await api('offer', { id: 'hardware' })).offer;
    expect(before.isInterested).toBe(false);
    const { offer } = await api('offer.interest', { id: 'hardware', on: true });
    expect(offer.isInterested).toBe(true);
    expect(offer.interestedCount).toBe(before.interestedCount + 1);
    const again = make(storage);
    expect((await again.api('offer', { id: 'hardware' })).offer.isInterested).toBe(true);
    await again.api('offer.interest', { id: 'hardware', on: false });
    expect((await again.api('offers', { tab: 'interesan' })).offers.map((o) => o.id)).not.toContain('hardware');
  });

  it('filtra la comunidad por rol y por texto sin acentos', async () => {
    const { api } = make();
    const socios = (await api('people', { filter: 'socios' })).people;
    expect(socios.every((x) => x.role === 'socio')).toBe(true);
    expect((await api('people', { q: 'lucia' })).people[0].name).toBe('Lucía Martín');
  });

  it('valida el perfil antes de guardar', async () => {
    const { api } = make();
    await expect(api('profile.update', { name: '  ' })).rejects.toThrow('Nombre');
    await expect(api('profile.update', { name: 'Álvaro', linkedin: 'linkedin.com/x' })).rejects.toThrow('LinkedIn');
    await expect(api('profile.update', { name: 'Álvaro', links: { web: 'javascript:alert(1)' } })).rejects.toThrow('Web');
    await expect(api('profile.update', { name: 'Álvaro', links: { instagram: '@alvaro' } })).rejects.toThrow('Instagram');
    expect((await api('profile.update', { name: 'Álvaro Pérez' })).me.initials).toBe('ÁP');
  });

  it('simula vacío, error y reinicio', async () => {
    const { api } = make();
    await api('demo.settings', { empty: true });
    expect((await api('offers')).offers).toEqual([]);
    await api('demo.settings', { empty: false, error: true });
    await expect(api('feed')).rejects.toThrow('No hay conexión');
    await api('demo.reset');
    expect((await api('feed')).items.length).toBeGreaterThan(0);
  });

  it('rechaza acciones que no existen', async () => {
    const { api } = make();
    await expect(api('borrar-todo')).rejects.toThrow('Acción desconocida');
  });

  it('el CV es información general: se ve en el perfil de cada socio (decisión 0009)', async () => {
    const { api } = make();
    expect((await api('person', { id: 'pablo' })).person.cv.name).toBe('CV-Pablo-Herrera.pdf');
    await expect(api('offer.interested', { id: 'astro' })).rejects.toThrow('Acción desconocida');
  });

  it('el correo nunca sale en el perfil de otra persona (decisión 0010)', async () => {
    const { api } = make();
    const { person } = await api('person', { id: 'hugo' });
    expect(person.email).toBeUndefined();
    expect(person.phone).toBeUndefined();
    expect('email' in (await api('prefs')).prefs.privacy).toBe(false);
  });

  it('las ofertas enlazan fuera y publicar pide el enlace (decisión 0008)', async () => {
    const { api } = make();
    expect((await api('offer', { id: 'growth' })).offer.applyUrl).toMatch(/^https:\/\//);
    expect((await api('offer', { id: 'astro' })).offer.applyLabel).toBe('Escribir para aplicar');
    await expect(api('offer.create', { title: 'Prueba' })).rejects.toThrow('enlace');
    const { offer } = await api('offer.create', { title: 'Prueba', apply: 'https://example.com/x' });
    expect(offer.applyUrl).toBe('https://example.com/x');
  });

  it('sube y quita tu CV', async () => {
    const { api } = make();
    expect((await api('cv.remove')).me.cv).toBeNull();
    expect((await api('cv.upload', { name: 'cv.pdf', size: '90 KB' })).me.cv.name).toBe('cv.pdf');
  });

  it('con datos extremos los textos se alargan pero la forma no cambia', async () => {
    const { api } = make();
    await api('demo.settings', { extreme: true });
    const { offers } = await api('offers');
    expect(offers[0].interestedCount).toBe(999);
    expect((await api('person', { id: 'lucia' })).person.name.length).toBeGreaterThan(40);
  });
});

describe('roles y puntos (modelo de la PR #87)', () => {
  it('«Ver como» cambia el cargo y los permisos', async () => {
    const { api } = make();
    await api('demo.settings', { viewAs: 'socio' });
    const { me } = await api('me');
    expect([me.canManage, me.canPublish, me.positionLabel]).toEqual([false, false, 'Socio']);
    await api('demo.settings', { viewAs: 'responsable' });
    const r = (await api('me')).me;
    expect([r.canManage, r.canPublish]).toEqual([true, true]);
  });

  it('la Junta pone el enlace de las entradas de un evento', async () => {
    const { api } = make();
    expect((await api('event', { id: 'invest' })).event.ticketUrl).toMatch(/^https:/);
    await expect(api('event.link', { id: 'cena', url: 'https://x.es/e' })).rejects.toThrow('Solo la Junta');
    await api('demo.settings', { viewAs: 'junta' });
    await expect(api('event.link', { id: 'cena', url: 'entradas.com' })).rejects.toThrow('https://');
    expect((await api('event.link', { id: 'cena', url: 'https://entradas.ejemplo.es/cena' })).event.ticketUrl).toBe('https://entradas.ejemplo.es/cena');
    expect((await api('event.link', { id: 'cena', url: '' })).event.ticketUrl).toBeNull();
  });

  it('la Junta cambia la foto del evento y pone el enlace a la carpeta de fotos', async () => {
    const { api } = make();
    expect((await api('event', { id: 'camp' })).event.photosUrl).toMatch(/^https:/);
    await expect(api('event.album', { id: 'feria', url: 'https://drive.google.com/x' })).rejects.toThrow('Solo la Junta');
    await api('demo.settings', { viewAs: 'junta' });
    expect((await api('event.photo', { id: 'feria', cover: 'pitch' })).event.cover).toBe('pitch');
    await expect(api('event.album', { id: 'feria', url: 'drive.google.com' })).rejects.toThrow('https://');
    expect((await api('event.album', { id: 'feria', url: 'https://drive.google.com/fotos' })).event.photosUrl).toBe('https://drive.google.com/fotos');
  });

  it('los responsables tienen los mismos permisos que la Junta', async () => {
    const { api } = make();
    await api('demo.settings', { viewAs: 'responsable' });
    expect((await api('event.points', { id: 'cena', points: 10 })).event.points).toBe(10);
    expect((await api('event.link', { id: 'cena', url: 'https://entradas.ejemplo.es/c' })).event.ticketUrl).toBe('https://entradas.ejemplo.es/c');
    expect((await api('event.album', { id: 'camp', url: 'https://drive.google.com/f' })).event.photosUrl).toBe('https://drive.google.com/f');
    expect((await api('me')).me.canPublish).toBe(true);
  });

  it('la Junta decide cuántos puntos da asistir a cada evento', async () => {
    const { api } = make();
    await expect(api('event.points', { id: 'invest', points: 5 })).rejects.toThrow('Solo la Junta');
    await api('demo.settings', { viewAs: 'junta' });
    expect((await api('event', { id: 'invest' })).event.points).toBe(20);
    expect((await api('event.points', { id: 'invest', points: 30 })).event.points).toBe(30);
    expect((await api('event.points', { id: 'cena', points: 0 })).event.points).toBe(0);
    const before = (await api('ranking')).ranking.find((x) => x.id === 'alvaro').points;
    await api('event.points', { id: 'camp', points: 50 });
    expect((await api('ranking')).ranking.find((x) => x.id === 'alvaro').points).toBe(before + 20);
  });

  it('pagar el Neon Pass da acceso al momento (decisión 0002)', async () => {
    const { api } = make();
    expect((await api('member.join', { plan: 'curso' })).status).toBe('pagada');
  });

  it('los puntos llegan al escanear el QR del evento, una sola vez (decisión 0004)', async () => {
    const { api } = make();
    const first = await api('event.checkin', { id: 'notion' });
    expect(first.isNew).toBe(true);
    expect((await api('event.checkin', { id: 'notion' })).isNew).toBe(false);
  });
});

describe('acceso, activación y alta (spec 001)', () => {
  it('entrar con correo y contraseña solo funciona con una cuenta que existe', async () => {
    const { api } = make();
    await expect(api('auth.login', { email: 'nadie@gmail.com', password: 'start2026' })).rejects.toThrow('Correo o contraseña incorrectos');
    await expect(api('auth.login', { email: 'alvaro.carpintero@alumnos.uc3m.es', password: 'otra-cosa' })).rejects.toThrow('Correo o contraseña incorrectos');
    expect((await api('auth.login', { email: ' Alvaro.Carpintero@alumnos.uc3m.es', password: 'start2026' })).ok).toBe(true);
  });

  it('activar: manda código a socios de antes y a quien pagó; a otros no manda nada', async () => {
    const { api } = make();
    await expect(api('access.activate', { email: 'lucia' })).rejects.toThrow('correo completo');
    expect((await api('access.activate', { email: 'lucia@gmail.com' })).sent).toBe(false);
    const r = await api('access.activate', { email: 'Lucia.Martin@alumnos.uc3m.es ' });
    expect(r.sent).toBe(true);
    expect(r.masked).toBe('lu***@alumnos.uc3m.es');
    expect((await api('access.activate', { email: 'nora.prieto@alumnos.uc3m.es' })).sent).toBe(true);
  });

  it('el código correcto abre el alta con la etiqueta y el número del CSV', async () => {
    const { api } = make();
    await expect(api('access.verify', { email: 'lucia.martin@alumnos.uc3m.es', code: '000000' })).rejects.toThrow('incorrecto');
    const { pending } = await api('access.verify', { email: 'lucia.martin@alumnos.uc3m.es', code: '482913' });
    expect(pending).toMatchObject({ email: 'lucia.martin@alumnos.uc3m.es', title: 'socio', number: 17 });
    await expect(api('access.password', { password: 'corta' })).rejects.toThrow('8 caracteres');
    expect((await api('access.password', { password: 'una-buena-clave' })).ok).toBe(true);
    expect((await api('alta.prefill')).prefill.title).toBe('socio');
  });

  it('crear la cuenta tras pagar: espera a que el pago esté confirmado', async () => {
    const { api } = make();
    expect((await api('checkout.status')).paid).toBe(false);
    await api('member.join', { plan: 'premium', email: 'nora.prieto@alumnos.uc3m.es' });
    const st = await api('checkout.status');
    expect(st).toMatchObject({ paid: true, email: 'nora.prieto@alumnos.uc3m.es' });
    await expect(api('account.create', { email: 'nora.prieto@alumnos.uc3m.es', password: '123' })).rejects.toThrow('8 caracteres');
    await api('account.create', { email: 'nora.prieto@alumnos.uc3m.es', password: 'una-buena-clave' });
    expect((await api('account.create', { email: 'nora.prieto@alumnos.uc3m.es', google: true })).ok).toBe(true);
    const { prefill } = await api('alta.prefill');
    expect(prefill.title).toBe('starter');
    expect(prefill.number).toBe(51);
  });

  it('terminar el alta pide lo obligatorio, y el departamento solo a starters', async () => {
    const { api } = make();
    await api('access.verify', { email: 'nora.prieto@alumnos.uc3m.es', code: '482913' });
    const ok = { firstName: 'Nora', lastName: 'Prieto Gil', phone: '+34 612 345 678', university: 'Universidad Carlos III de Madrid', career: 'Periodismo', course: '2.º', privacy: true };
    await expect(api('alta.finish', { ...ok, phone: '612' })).rejects.toThrow('Teléfono');
    await expect(api('alta.finish', { ...ok, privacy: false })).rejects.toThrow('política de privacidad');
    await expect(api('alta.finish', ok)).rejects.toThrow('departamento');
    const { me } = await api('alta.finish', { ...ok, department: 'Marketing', type: 'ENFP' });
    expect(me).toMatchObject({ name: 'Nora Prieto Gil', title: 'starter', department: 'Marketing', number: 51, onboarded: true });
    const now = (await api('me')).me;
    expect(now).toMatchObject({ title: 'starter', department: 'Marketing', points: 0 });
    expect(now.stampList).toHaveLength(0);
  });

  it('un socio de antes no elige departamento y el correo ya activado no vuelve a pedir código', async () => {
    const { api } = make();
    await api('access.verify', { email: 'lucia.martin@alumnos.uc3m.es', code: '482913' });
    const { me } = await api('alta.finish', { firstName: 'Lucía', lastName: 'Martín', phone: '+34600000000', university: 'Universidad Carlos III de Madrid', career: 'ADE', course: '3.º', privacy: true, department: 'IT' });
    expect(me).toMatchObject({ title: 'socio', department: null, number: 17 });
    expect((await api('access.activate', { email: 'lucia.martin@alumnos.uc3m.es' })).sent).toBe(false);
  });
});
