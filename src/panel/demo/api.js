// API falsa del prototipo. Misma firma que el cliente de la PR #87
// (`api(action, input)` → promesa con JSON o error con mensaje), así que el día
// que exista el backend se cambia este archivo y las pantallas no se tocan.
// El estado de la demo vive en localStorage para que «Me interesa», los sellos o
// el perfil sobrevivan a una recarga; «Reiniciar demo» lo borra.
import { AUTHORIZED, DEMO_CODE, DEMO_PASSWORD, LEGACY_MEMBERS, NEXT_MEMBER_NUMBER, POINTS_BASE, STARTER_OF_MONTH, VIEW_AS, canSetEventPoints, canShowEventQr, CHECKINS_SEED, CHECKIN_BEFORE_H, NOW, canManage, canPublish, titleLabel, LOOKING, STARTUPS, TODAY, CVS, EVENTS, FEED, ME, OFFERS, PEOPLE, STAMPS, COMPANIES, TYPE_COUNTS, FAMILIES, TYPE_NAMES, familyOf, levelFor } from './data.js';
import { assertProfileLinks, instagramUser, linkedinUser } from './links.js';

const KEY = 'start-panel-demo';

export const DEMO_DEFAULTS = { latency: 'normal', empty: false, error: false, extreme: false, viewAs: 'starter' };

// «Datos extremos»: para ver dónde se rompe la interfaz con contenido real feo.
const extremePerson = (x) => ({
  ...x,
  name: x.id === 'lucia' ? 'María de los Ángeles Fernández-Villaverde Rodríguez' : `${x.name} de la Concepción`,
  career: 'Doble Grado en Ingeniería Informática y Administración de Empresas',
  department: x.department ? `${x.department} y Comunicación Corporativa` : x.department,
  bio: 'Me interesan el growth, las marcas que empiezan, la inversión de impacto y conocer a gente con ganas de montar cosas de verdad.',
});

function fresh() {
  return {
    me: { ...ME },
    interests: OFFERS.filter((o) => o.id === 'growth' || o.id === 'analista').map((o) => o.id),
    offers: [],
    status: {},
    points: [],
    eventPoints: {}, // puntos de evento cambiados por la Junta: { [id]: n }
    eventLinks: {}, // enlace de entradas cambiado por la Junta: { [id]: url | null }
    eventPhotos: {}, // miniatura (una sola) del evento cambiada por la Junta: { [id]: clave de foto o URL }
    eventAlbums: {}, // enlace a la carpeta de fotos (después del evento): { [id]: url | null }
    checkins: { ...CHECKINS_SEED }, // { [evento]: [personas] } quién escaneó el QR de cada evento
    applications: [],
    changes: {},
    prefs: { privacy: { gente: true } },
    pending: null, // quien está dándose de alta: { email, title, number }
    claimed: [], // correos del CSV ya activados
    settings: { ...DEMO_DEFAULTS },
  };
}

export function createDemoApi({ storage = safeStorage(), wait = sleep } = {}) {
  let state = load();
  // ?como=socio|starter|responsable|it|junta abre la demo con esa jerarquía (enlaces para enseñarla).
  try {
    const como = new URLSearchParams(globalThis.location?.search ?? '').get('como');
    if (como && VIEW_AS[como]) state = { ...state, settings: { ...state.settings, viewAs: como } };
  } catch {}

  function load() {
    try {
      const raw = storage?.getItem(KEY);
      // Los campos nuevos del perfil (p. ej. la universidad) se rellenan aunque la demo guardada sea anterior.
      if (raw) { const saved = JSON.parse(raw); const base = fresh(); const settings = { ...base.settings, ...saved.settings }; if (!VIEW_AS[settings.viewAs]) settings.viewAs = base.settings.viewAs; return { ...base, ...saved, checkins: saved.checkins ?? base.checkins, settings, me: { ...base.me, ...saved.me, title: base.me.title, role: base.me.role, department: base.me.department } }; }
    } catch {}
    return fresh();
  }
  // ¿Tiene derecho a activar? Socio de antes sin activar, o pago confirmado en Neon.
  function eligible(e) {
    const legacy = LEGACY_MEMBERS.find((x) => x.email === e);
    if (legacy) return state.claimed.includes(e) ? null : { email: e, title: legacy.title, number: legacy.number };
    if (AUTHORIZED.includes(e)) return { email: e, title: e.startsWith('nora.') ? 'starter' : 'socio', number: NEXT_MEMBER_NUMBER };
    return null;
  }
  function save() {
    try { storage?.setItem(KEY, JSON.stringify(state)); } catch {}
  }

  // Tú, con el cargo que se esté probando en «Ver como» (botón DEMO).
  const meNow = () => {
    const patch = VIEW_AS[state.settings.viewAs]?.patch ?? {};
    // Quien acaba de darse de alta conserva su departamento mientras «Ver como» coincida con su etiqueta.
    const me = { ...state.me, ...patch, ...(state.me.fresh && patch.title === state.me.title ? { department: state.me.department } : {}) };
    const extra = awardedFor(me.id).map((e) => e.stamp).filter((st) => !me.stamps.includes(st));
    return extra.length ? { ...me, stamps: [...me.stamps, ...extra] } : me;
  };
  const person = (id) => {
    if (id === state.me.id) return meNow();
    const x = PEOPLE.find((y) => y.id === id);
    return x && state.changes[id] ? { ...x, ...state.changes[id] } : x;
  };
  const people = () => PEOPLE.map((x) => person(x.id));
  const pointsOf = (id) => Math.max(0, (POINTS_BASE[id] ?? 0) + state.points.filter((x) => x.person === id).reduce((n, x) => n + x.points, 0)
    + awardedFor(id).reduce((n, e) => n + eventPointsOf(e), 0));
  const allOffers = () => [...state.offers, ...OFFERS];
  // «Lo nuevo en Start»: solo lo publicado la última semana en Oportunidades y Eventos.
  const DAY = 86400000;
  const daysAgo = (iso) => Math.round((new Date(TODAY) - new Date(iso ?? '2000-01-01')) / DAY);
  const agoLabel = (n) => (n <= 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`);
  const news = (events, offers) => [
    ...offers.filter((o) => daysAgo(o.posted) <= 7).map((o) => ({ kind: 'offer', id: o.id, href: `#/oferta/${o.id}`, title: o.title, by: `${o.company.name} · ${o.kind}`, company: o.company, days: daysAgo(o.posted) })),
    ...events.filter((e) => daysAgo(e.posted) <= 7).map((e) => ({ kind: 'event', id: e.id, href: `#/evento/${e.id}`, title: e.title, by: `${e.when} · ${e.where}`, days: daysAgo(e.posted) })),
  ].sort((a, b) => a.days - b.days).map((x) => ({ ...x, ago: agoLabel(x.days) }));
  const decorateOffer = (o) => {
    const mine = state.interests.includes(o.id);
    const interested = o.interested.filter((id) => id !== state.me.id);
    const all = mine ? [state.me.id, ...interested] : interested;
    const X = state.settings.extreme;
    const company = COMPANIES[o.company] ?? o.company;
    return {
      ...o,
      ...(X ? { title: `${o.title} para el equipo internacional de producto y crecimiento`, deadline: 'Hasta el 31 de diciembre de 2026', place: 'Híbrida · Madrid, Barcelona y remoto' } : {}),
      company: X ? { ...company, name: `${company.name} International Ventures Group` } : company,
      interestedCount: X ? 999 : all.length,
      interestedPeople: all.slice(0, 3).map(person).filter(Boolean),
      isInterested: mine,
      daysLeft: o.closes ? Math.round((new Date(`${o.closes}T12:00:00`) - new Date(`${TODAY}T12:00:00`)) / 864e5) : null,
      isMine: Boolean(o.mine || o.createdByMe),
      applyUrl: o.apply ?? null,
      applyLabel: String(o.apply ?? '').startsWith('mailto:') ? 'Escribir para aplicar' : 'Aplicar en su web',
    };
  };
  const decoratePerson = (x0) => {
    const x = state.settings.extreme ? extremePerson(x0) : x0;
    return { ...x, points: pointsOf(x.id), family: familyOf(x.type), typeName: TYPE_NAMES[x.type], level: levelFor(x.stamps.length), stampList: x.stamps.map((s) => STAMPS[s]), titleLabel: titleLabel(x), positionLabel: titleLabel(x), canManage: canManage(x), canPublish: canPublish(x),
      // El CV, como lo da la vista profiles: si lo subió, lo ven los socios. El correo y el teléfono nunca (decisión 0010).
      ...(x.id === state.me.id ? {} : { cv: CVS[x.id] ? { name: `CV-${x.name.replace(/ /g, '-')}.pdf`, meta: CVS[x.id] } : null }) };
  };

  const eventPointsOf = (e) => state.eventPoints[e.id] ?? e.points ?? 0;
  // Check-in por QR: el socio escanea el QR del evento y los puntos y el sello se suman al momento.
  const startOf = (e) => new Date(`${e.date}T${e.time}:00`);
  const nowDate = () => new Date(NOW);
  const checkinOpen = (e) => {
    const now = nowDate();
    const opens = new Date(startOf(e).getTime() - CHECKIN_BEFORE_H * 36e5);
    const closes = new Date(`${e.end ?? e.date}T23:59:59`);
    return opens <= now && now <= closes;
  };
  const checkinsOf = (id) => state.checkins[id] ?? [];
  // Eventos cuyo QR ya escaneó una persona: sus puntos y su sello ya están dados.
  const awardedFor = (pid) => EVENTS.filter((e) => checkinsOf(e.id).includes(pid));
  const decorateEvent = (e) => {
    const d = new Date(`${e.date}T12:00:00`);
    const days = Math.round((d - new Date(`${TODAY}T12:00:00`)) / 864e5);
    return {
      ...e,
      points: eventPointsOf(e), canSetPoints: canSetEventPoints(meNow()),
      ticketUrl: e.id in state.eventLinks ? state.eventLinks[e.id] : (e.ticketUrl ?? null), // dónde se compran o reservan las entradas (fuera de la app)
      cover: state.eventPhotos[e.id] ?? e.cover, // una sola foto: clave de `photos` o una URL
      photosUrl: e.id in state.eventAlbums ? state.eventAlbums[e.id] : (e.photosUrl ?? null), // carpeta de fotos, después del evento
      canShowQr: canShowEventQr(meNow()), checkinOpen: checkinOpen(e), checkinCount: checkinsOf(e.id).length,
      checkedIn: checkinsOf(e.id).includes(state.me.id),
      day: String(d.getDate()), month: MONTHS[d.getMonth()].slice(0, 3).toUpperCase(),
      when: `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} · ${e.time}`,
      inDays: days, relative: e.past ? 'Ya pasó' : checkinOpen(e) && days === 0 ? 'Hoy · check-in abierto' : days === 0 ? 'Hoy' : days === 1 ? 'Mañana' : `En ${days} días`,
      hasStamp: meNow().stamps.includes(e.stamp), stamp: STAMPS[e.stamp],
    };
  };

  const actions = {
    me: () => ({ me: { ...decoratePerson(meNow()), viewAs: state.settings.viewAs } }),

    feed: () => {
      if (state.settings.empty) return { items: [], newcomers: [] };
      const items = FEED.map((f) => {
        if (f.kind === 'event') {
          return { ...f, event: decorateEvent(EVENTS.find((x) => x.id === f.event)) };
        }
        if (f.kind === 'offer') return { ...f, offer: decorateOffer(allOffers().find((o) => o.id === f.offer)) };
        if (f.kind === 'stamp') return { ...f, stamp: STAMPS[f.stamp], mine: state.me.stamps.includes(f.stamp), myCount: state.me.stamps.length };
        if (f.kind === 'joined') return { ...f, people: f.people.map(person) };
        return f;
      }).filter((f) => f.kind !== 'joined');
      const newcomers = PEOPLE.filter((x) => x.isNew).map(decoratePerson);
      const sameCareer = PEOPLE.filter((x) => x.career === state.me.career && x.id !== state.me.id).slice(0, 3).map(decoratePerson);
      return { items, newcomers, sameCareer };
    },

    people: ({ q = '', filter = 'todos', type = null } = {}) => {
      if (state.settings.empty) return { people: [], total: 0 };
      const needle = normalize(q);
      const list = people().filter((x) => x.active !== false && (filter === 'todos' || (filter === 'socios' ? x.title === 'socio' : x.title !== 'socio'))
        && (!type || x.type === type)
        && (!needle || normalize(`${x.name} ${x.career}`).includes(needle))).map(decoratePerson);
      const leaders = filter === 'todos' && !needle && !type ? people().filter((x) => x.role === 'junta').sort((a, b) => (a.title === 'junta' ? -1 : b.title === 'junta' ? 1 : 0)).map(decoratePerson) : [];
      return { people: list, total: list.length, leaders };
    },

    person: ({ id }) => {
      const x = person(id);
      if (!x) throw new Error('Esa persona ya no está en Start.');
      const team = x.department ? PEOPLE.filter((y) => y.department === x.department && y.id !== x.id).map(decoratePerson) : [];
      const sameType = PEOPLE.filter((y) => y.type === x.type && y.id !== x.id).map(decoratePerson);
      return { person: decoratePerson(x), team, sameType };
    },

    map: () => ({
      myType: state.me.type,
      families: FAMILIES.map((f) => ({
        ...f,
        total: f.codes.reduce((n, c) => n + TYPE_COUNTS[c], 0),
        types: f.codes.map((c) => ({ code: c, name: TYPE_NAMES[c], count: TYPE_COUNTS[c], faces: PEOPLE.filter((y) => y.type === c).slice(0, 3) })),
      })),
    }),

    offers: ({ tab = 'todas', kind = null, q = '' } = {}) => {
      if (state.settings.empty) return { offers: [], counts: { todas: 0, interesan: 0, mias: 0 } };
      const all = allOffers().map(decorateOffer);
      const needle = normalize(q);
      const list = (tab === 'interesan' ? all.filter((o) => o.isInterested) : tab === 'mias' ? all.filter((o) => o.isMine) : all)
        .filter((o) => (!kind || o.kind === kind) && (!needle || normalize(`${o.title} ${o.company.name} ${o.kind}`).includes(needle)));
      return { offers: list, counts: { todas: all.length, interesan: all.filter((o) => o.isInterested).length, mias: all.filter((o) => o.isMine).length } };
    },

    offer: ({ id }) => {
      const o = allOffers().find((x) => x.id === id);
      if (!o) throw new Error('Esta oferta ya no está publicada.');
      return { offer: decorateOffer(o) };
    },

    'offer.interest': ({ id, on }) => {
      const firstTime = on && state.interests.length === 0;
      state.interests = on ? [...new Set([id, ...state.interests])] : state.interests.filter((x) => x !== id);
      save();
      return { offer: actions.offer({ id }).offer, firstTime };
    },

    'cv.upload': ({ name = 'Mi-CV.pdf', size = '160 KB' } = {}) => {
      state.me = { ...state.me, cv: { name, size, updated: 'hoy' } };
      save();
      return actions.me();
    },
    'cv.remove': () => { state.me = { ...state.me, cv: null }; save(); return actions.me(); },

    'offer.create': (input) => {
      const title = String(input.title ?? '').trim();
      if (!title) throw new Error('Ponle un título a la oferta.');
      const apply = String(input.apply ?? '').trim();
      if (!/^(https:\/\/|mailto:)\S+$/.test(apply)) throw new Error('Pon el enlace donde se aplica: una web que empiece por https:// o un correo con mailto:.');
      const o = { id: `o${Date.now()}`, apply, posted: TODAY, title, company: 'start', kind: input.kind || 'Proyecto', kindColor: 'lavender', deadline: input.deadline || 'Sin fecha', place: input.place || 'Por definir', duration: '—', hours: '—', pay: '—', cover: 'equipo', desc: input.desc || '', contact: state.me.name.split(' ')[0], interested: [], createdByMe: true };
      state.offers = [o, ...state.offers];
      save();
      return { offer: decorateOffer(o) };
    },

    // Inicio: lo tuyo y lo nuevo, en piezas cortas (cada carrusel con pocas tarjetas).
    home: () => {
      const empty = state.settings.empty;
      const events = EVENTS.map(decorateEvent).filter((e) => !e.past).sort((a, b) => a.date.localeCompare(b.date));
      const offers = allOffers().map(decorateOffer);
      const newcomers = PEOPLE.filter((x) => x.isNew);
      const same = PEOPLE.filter((x) => x.career === state.me.career && !x.isNew);
      const people = [...newcomers.slice(0, 3), ...same.slice(0, 2)].map((x) => ({ ...decoratePerson(x), looking: LOOKING[x.id] ?? x.bio, reason: x.isNew ? 'Nuevo en Start' : 'Estudia lo mismo que tú' }));
      if (empty) return { counts: { planes: 0, gente: 0, oportunidades: 0 }, news: [], events: [], offers: [], people: [], startups: [] };
      return {
        counts: { planes: events.length, gente: PEOPLE.filter((x) => x.active !== false).length + 1, oportunidades: offers.filter((o) => !o.isInterested && (o.daysLeft ?? 99) >= 0).length },
        news: news(events, offers),
        events: events.slice(0, 5),
        offers: offers.filter((o) => !o.isInterested && !o.isMine).sort((a, b) => b.interestedCount - a.interestedCount).slice(0, 4),
        people,
        startups: STARTUPS.map((x) => ({ ...x, founder: decoratePerson(person(x.founder)) })),
        starterOfMonth: { ...STARTER_OF_MONTH, person: decoratePerson(person(STARTER_OF_MONTH.person)) },
      };
    },
    // Acceso y alta (docs/specs/001-acceso-y-pago). En el real: Supabase Auth + /api/panel/*.
    'auth.login': ({ email = '', password = '' } = {}) => {
      const e = cleanEmail(email);
      if (!AUTHORIZED.includes(e) || password !== DEMO_PASSWORD) throw new Error('Correo o contraseña incorrectos.');
      return { ok: true };
    },
    'auth.google': () => ({ ok: true }),
    // Activar: si el correo tiene derecho, manda el código; si no, no manda nada (y no dice por qué).
    'access.activate': ({ email = '' } = {}) => {
      const e = cleanEmail(email);
      if (!EMAIL_RE.test(e)) throw new Error('Escribe tu correo completo.');
      if (!eligible(e)) return { sent: false };
      return { sent: true, email: e, masked: maskEmail(e), demoCode: DEMO_CODE };
    },
    'access.verify': ({ email = '', code = '' } = {}) => {
      const e = cleanEmail(email);
      const who = eligible(e);
      if (!who) throw new Error('Este correo no tiene una cuenta por activar.');
      if (String(code).trim() !== DEMO_CODE) throw new Error('Código incorrecto. Revisa el correo o pide otro.');
      state.pending = who; save();
      return { ok: true, pending: who };
    },
    'access.password': ({ password = '' } = {}) => {
      checkPassword(password);
      if (!state.pending) throw new Error('Vuelve a pedir el código para seguir.');
      return { ok: true };
    },
    // Tras pagar en Stripe: el webhook de Neon tarda unos segundos en confirmar.
    'checkout.status': () => {
      const last = state.applications.at(-1);
      return last?.status === 'pagada' ? { paid: true, email: last.email, plan: last.plan } : { paid: false };
    },
    'account.create': ({ email = '', password = '', google = false } = {}) => {
      const e = cleanEmail(email);
      if (!EMAIL_RE.test(e)) throw new Error('Escribe tu correo completo.');
      if (!google) checkPassword(password);
      const last = state.applications.at(-1);
      if (last?.status !== 'pagada') throw new Error('Aún no nos ha llegado tu pago. Espera unos segundos.');
      state.pending = { email: e, title: last.plan === 'premium' ? 'starter' : 'socio', number: NEXT_MEMBER_NUMBER }; save();
      return { ok: true, pending: state.pending };
    },
    'alta.prefill': () => ({ prefill: state.pending ?? { email: state.me.links?.email ?? '', title: meNow().title, number: state.me.number } }),
    // «Terminar»: aquí se crea la cuenta (en el real, users + memberships en una transacción).
    'alta.finish': (f = {}) => {
      const p = state.pending ?? actions['alta.prefill']().prefill;
      const firstName = String(f.firstName ?? '').trim(), lastName = String(f.lastName ?? '').trim();
      if (!firstName || !lastName) throw new Error('Nombre y apellidos: revisa estos campos.');
      const phone = normalizePhone(f.phone);
      if (!phone) throw new Error('Teléfono: escríbelo con el prefijo, por ejemplo +34 612 345 678.');
      if (!f.university || !String(f.career ?? '').trim() || !f.course) throw new Error('Estudios: falta universidad, carrera o curso.');
      if (!f.privacy) throw new Error('Para terminar, acepta la política de privacidad.');
      if (p.title === 'starter' && !f.department) throw new Error('Elige tu departamento.');
      // Enlaces: la pantalla ya les añade https:// y quita la @; aquí se comprueba como lo hará la base de datos.
      const links = { linkedin: String(f.linkedin ?? '').trim(), instagram: instagramUser(f.instagram), web: String(f.web ?? '').trim(), other: String(f.other ?? '').trim() };
      assertProfileLinks(links);
      const name = `${firstName} ${lastName}`;
      // Cuenta nueva: empieza sin puntos ni sellos (en la demo, con otra id que la de Álvaro).
      state.me = {
        ...state.me, id: 'nuevo', fresh: true, stamps: [], name, initials: (firstName[0] + lastName[0]).toUpperCase(), phone, university: f.university, career: f.career.trim(), course: f.course,
        title: p.title, department: p.title === 'starter' ? f.department : null, number: p.number, type: f.type || null, bio: f.bio ?? '', photo: Boolean(f.photo),
        interests: f.interests ?? [], looking: f.looking ?? null, cv: f.cv ?? null, public_consent: f.gente !== false, news: Boolean(f.news),
        linkedin: links.linkedin, links: { ...state.me.links, email: p.email, linkedin: linkedinUser(links.linkedin), instagram: links.instagram, web: links.web, other: links.other },
        onboarded: true,
      };
      if (LEGACY_MEMBERS.some((x) => x.email === p.email)) state.claimed = [...new Set([...state.claimed, p.email])];
      state.pending = null;
      state.settings = { ...state.settings, viewAs: p.title };
      save();
      return { me: { ...state.me } };
    },

    // Gestión › resumen: las cifras que le importan a tu cargo.
    'gestion.summary': () => {
      const me = meNow();
      const mine = allOffers().map(decorateOffer).filter((o) => o.isMine);
      return {
        offers: canPublish(me) ? { published: mine.length } : null,
        checkin: canShowEventQr(me) ? { open: EVENTS.filter(checkinOpen).length } : null,
      };
    },


    // Puntos del mes y Starter del mes (solo Starters; los socios no entran en el ranking).
    ranking: () => {
      const me = meNow();
      const starters = [...people().filter((x) => x.title !== 'socio'), ...(me.title !== 'socio' ? [me] : [])]
        .map((x) => ({ ...decoratePerson(x), points: pointsOf(x.id) }))
        .sort((a, b) => b.points - a.points);
      const som = person(STARTER_OF_MONTH.person);
      return {
        month: 'noviembre', ranking: starters, myRank: starters.findIndex((x) => x.id === me.id) + 1 || null,
        starterOfMonth: { ...STARTER_OF_MONTH, person: decoratePerson(som) },
        log: state.points.slice(-5).reverse().map((x) => ({ ...x, person: person(x.person) })),
      };
    },


    events: ({ tab = 'proximos' } = {}) => {
      if (state.settings.empty) return { events: [], all: [] };
      const all = EVENTS.map(decorateEvent).sort((a, b) => a.date.localeCompare(b.date));
      const list = tab === 'pasados' ? all.filter((e) => e.past).reverse() : all.filter((e) => !e.past);
      return { events: list, all };
    },
    event: ({ id }) => {
      const e = EVENTS.find((x) => x.id === id);
      if (!e) throw new Error('Este evento ya no está publicado.');
      return { event: decorateEvent(e) };
    },


    prefs: () => ({ prefs: state.prefs }),
    'prefs.update': ({ group, key, value }) => {
      state.prefs = { ...state.prefs, [group]: { ...state.prefs[group], [key]: value } };
      save();
      return { prefs: state.prefs };
    },
    // Hacerse socio desde la pantalla de acceso. En la demo el pago siempre sale bien.
    // Pagar el Neon Pass da acceso al momento: el webhook de Stripe crea la cuenta y la membresía.
    'member.join': ({ plan = 'curso', email = '' } = {}) => {
      state.applications = [...state.applications, { plan, email, at: 'ahora', status: 'pagada' }];
      save();
      return { status: 'pagada' };
    },


    // El socio escanea el QR del evento: suma los puntos y el sello al momento, una sola vez.
    'event.checkin': ({ id }) => {
      const e = EVENTS.find((x) => x.id === id);
      if (!e) throw new Error('Este QR no es de ningún evento de Start.');
      if (!checkinOpen(e)) throw new Error('El check-in de este evento no está abierto.');
      const me = state.me.id;
      if (checkinsOf(id).includes(me)) return { isNew: false, event: decorateEvent(e) };
      state.checkins = { ...state.checkins, [id]: [...checkinsOf(id), me] };
      save();
      return { isNew: true, points: eventPointsOf(e), stamp: STAMPS[e.stamp], total: pointsOf(me), level: levelFor(meNow().stamps.length), event: decorateEvent(e) };
    },
    // La foto del evento (una sola, la de la miniatura y la ficha). Solo la Junta.
    'event.photo': ({ id, cover }) => {
      if (!canSetEventPoints(meNow())) throw new Error('Solo la Junta cambian la miniatura del evento.');
      const e = EVENTS.find((x) => x.id === id);
      if (!e) throw new Error('Ese evento no existe.');
      if (!cover || typeof cover !== 'string') throw new Error('Elige una foto.');
      state.eventPhotos = { ...state.eventPhotos, [id]: cover };
      save();
      return { event: decorateEvent(e) };
    },
    // Enlace a la carpeta de fotos (Drive, etc.), para después del evento. Junta y responsables; vacío lo quita.
    'event.album': ({ id, url = '' } = {}) => {
      if (!canSetEventPoints(meNow())) throw new Error('Solo la Junta ponen el enlace de las fotos.');
      const e = EVENTS.find((x) => x.id === id);
      if (!e) throw new Error('Ese evento no existe.');
      const u = String(url ?? '').trim();
      if (u && !/^https:\/\/\S+\.\S+$/.test(u)) throw new Error('Enlace: pega la dirección completa, empezando por https://');
      state.eventAlbums = { ...state.eventAlbums, [id]: u || null };
      save();
      return { event: decorateEvent(e) };
    },
    // La Junta pone (o quita) el enlace de las entradas de un evento. La app no vende ni apunta: solo enlaza.
    'event.link': ({ id, url = '' } = {}) => {
      if (!canSetEventPoints(meNow())) throw new Error('Solo la Junta cambian el enlace de las entradas.');
      const e = EVENTS.find((x) => x.id === id);
      if (!e) throw new Error('Ese evento no existe.');
      const u = String(url ?? '').trim();
      if (u && !/^https:\/\/[^\s.]+\.[^\s]+$/.test(u)) throw new Error('Enlace: pega la dirección completa, empezando por https://');
      state.eventLinks = { ...state.eventLinks, [id]: u || null };
      save();
      return { event: decorateEvent(e) };
    },
    // La Junta decide cuántos puntos da asistir a un evento (0 = solo el sello).
    'event.points': ({ id, points }) => {
      if (!canSetEventPoints(meNow())) throw new Error('Solo la Junta deciden los puntos de un evento.');
      const e = EVENTS.find((x) => x.id === id);
      if (!e) throw new Error('Ese evento no existe.');
      const n = Number(points);
      if (!Number.isInteger(n) || n < 0 || n > 50) throw new Error('Puntos: entre 0 y 50.');
      state.eventPoints = { ...state.eventPoints, [id]: n };
      save();
      return { event: decorateEvent(e) };
    },


    'profile.update': (input) => {
      const name = String(input.name ?? '').trim();
      if (!name) throw new Error('Nombre: revisa este campo.');
      assertProfileLinks({ linkedin: input.linkedin, instagram: input.links?.instagram, web: input.links?.web, other: input.links?.other });
      state.me = { ...state.me, ...input, name, initials: name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() };
      save();
      return actions.me();
    },
    // Solo los perfiles completos salen en Gente y en el mapa: nombre, carrera, curso y foto son obligatorios.
    'photo.upload': () => { state.me = { ...state.me, photo: true }; save(); return actions.me(); },
    'onboarding.done': () => {
      const m = state.me;
      const missing = [!m.photo && 'foto', !String(m.career ?? '').trim() && 'carrera', !m.course && 'curso'].filter(Boolean);
      if (missing.length) throw new Error(`Falta: ${missing.join(', ')}.`);
      state.me = { ...m, onboarded: true }; save(); return actions.me();
    },

    // Ajustes del panel «Demo» (no existen en el backend real).
    'demo.settings': (input) => { state.settings = { ...state.settings, ...input }; save(); return { settings: state.settings }; },
    'demo.reset': () => { state = fresh(); save(); return { ok: true }; },
    'demo.signout': () => { state.me = { ...state.me, onboarded: false }; save(); return { ok: true }; },
  };

  async function api(action, input = {}) {
    const fn = actions[action];
    if (!fn) throw new Error(`Acción desconocida: ${action}`);
    const isDemo = action.startsWith('demo.');
    if (!isDemo) await wait(delayFor(state.settings.latency));
    if (!isDemo && state.settings.error && action !== 'me') throw new Error('No hay conexión. Revisa tu red y vuelve a intentarlo.');
    return structuredClone(fn(input));
  }

  return { api, getSettings: () => ({ ...state.settings }) };
}

function delayFor(latency) {
  if (latency === 'none') return 0;
  if (latency === 'slow') return 1600 + Math.random() * 600;
  return 180 + Math.random() * 260;
}
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cleanEmail = (e) => String(e).trim().toLowerCase();
export const maskEmail = (e) => { const [u, d] = e.split('@'); return `${u.slice(0, 2)}***@${d}`; };
// Formato de users.phone: +prefijo y 8 a 15 cifras. Sin prefijo, se entiende España.
export function normalizePhone(v) {
  const raw = String(v ?? '').replace(/[\s().-]/g, '');
  const n = raw.startsWith('+') ? raw : raw.length === 9 ? `+34${raw}` : raw;
  return /^\+[0-9]{8,15}$/.test(n) ? n : null;
}
function checkPassword(p) { if (String(p).length < 8) throw new Error('La contraseña necesita al menos 8 caracteres.'); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const normalize = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function safeStorage() {
  try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; }
}
