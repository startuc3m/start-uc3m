import { useEffect, useRef, useState } from 'react';
import Icon from '../ui/Icon.jsx';
import { Avatar, Carne, Logo, useApp } from '../ui/pieces.jsx';
import { back, go } from '../router.js';
import { normalizePhone } from '../api.js';
import { normalizeProfileLinks } from '../links.js';
import { FAMILIES, TYPE_NAMES, UNIVERSIDADES } from '../data.js';

// Acceso y alta (docs/specs/001-acceso-y-pago). Dos caminos:
//  1. Hazte socio: pagar = entrar. Tras Stripe, «Crear tu cuenta» (Google o correo y contraseña).
//  2. Soy socio: entrar (Google o correo y contraseña) o, la primera vez, activar la cuenta
//     con el correo que diste a Start → código de 6 cifras → cómo quieres entrar.
// Los dos terminan en el mismo perfil inicial. Los formularios van dentro del panel, no en ventanas.

const JUNTA_MAIL = 'mailto:startuc3m@gmail.com?subject=No%20puedo%20activar%20mi%20cuenta';
// El correo de la activación sobrevive a una recarga a mitad del proceso (no al cerrar la pestaña).
const remember = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} };
const recall = (k) => { try { return sessionStorage.getItem(k) ?? ''; } catch { return ''; } };

function Shell({ children }) {
  const { photos } = useApp();
  return (
    <div className="acceso">
      <div className="acceso-photo" style={{ backgroundImage: `url(${photos.sala})` }} aria-hidden="true" />
      <header className="acceso-top"><Logo className="logo" /><span className="t-mono">Desde 2013</span></header>
      <main className="acceso-panel">{children}</main>
    </div>
  );
}

// Un paso dentro del panel: «Volver», la etiqueta, el título y el formulario.
function Step({ eyebrow, title, onBack, children }) {
  const h = useRef(null);
  // Al cambiar de paso, el foco va al título: el lector de pantalla anuncia dónde estás.
  useEffect(() => { h.current?.focus({ preventScroll: true }); }, [title]);
  return (
    <div className="acceso-step">
      <button type="button" className="acceso-back press" onClick={onBack}><Icon name="arrow-left" size={18} /> Volver</button>
      <p className="t-mono" style={{ color: 'var(--lime)' }}>{eyebrow}</p>
      <h1 className="t-display acceso-h" tabIndex={-1} ref={h}>{title}</h1>
      {children}
    </div>
  );
}

const Primary = ({ children, busy, busyText, type = 'submit', onClick }) => (
  <div className="acceso-btns"><button type={type} className="btn btn--block btn--lime press" disabled={busy} onClick={onClick}>{busy ? busyText : children}</button></div>
);

function Field({ id, label, hint, err, aside, ...input }) {
  const desc = err ? `${id}-e` : hint ? `${id}-h` : undefined;
  return (
    <div className="field">
      {aside ? <div className="field-top"><label htmlFor={id}>{label}</label>{aside}</div> : <label htmlFor={id}>{label}</label>}
      <input id={id} className="input" aria-invalid={err ? true : undefined} aria-describedby={desc} {...input} />
      {err ? <p id={`${id}-e`} className="err" role="alert">{err}</p> : hint && <p id={`${id}-h`} className="field-hint">{hint}</p>}
    </div>
  );
}

// ---------- Camino 2: entrar / activar ----------
export function Acceso({ params = {} }) {
  const { api, refreshMe } = useApp();
  const paso = params.paso ?? '';
  const [email, setEmail] = useState(() => recall('acceso-correo'));
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [masked, setMasked] = useState(() => recall('acceso-masked'));
  const [demoCode, setDemoCode] = useState('');
  const [err, setErr] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  useEffect(() => { setErr(''); setNote(''); setPassword(''); }, [paso]);
  // Sin correo comprobado no se puede estar en «código» ni en «cómo entrar» (p. ej. al abrir el enlace a mano).
  useEffect(() => { if ((paso === 'codigo' || paso === 'como-entrar') && !masked) go('/acceso/activar', { replace: true }); }, [paso, masked]);

  const run = async (fn) => { setBusy(true); setErr(''); try { await fn(); } catch (x) { setErr(x.message); } finally { setBusy(false); } };
  const typeEmail = (e) => { setEmail(e.target.value); setErr(''); setNotFound(false); remember('acceso-correo', e.target.value); };

  const login = (e) => { e.preventDefault(); run(async () => { await api('auth.login', { email, password }); await refreshMe(); go('/inicio', { replace: true }); }); };
  const loginGoogle = () => run(async () => { await api('auth.google'); await refreshMe(); go('/inicio', { replace: true }); });
  const activate = (e) => {
    e?.preventDefault();
    run(async () => {
      const r = await api('access.activate', { email });
      if (!r.sent) { setNotFound(true); return; }
      setMasked(r.masked); remember('acceso-masked', r.masked); setDemoCode(r.demoCode); setCode('');
      if (paso === 'codigo') { setNote('Te hemos mandado un código nuevo.'); return; }
      go('/acceso/codigo');
    });
  };
  const verify = (value) => run(async () => {
    try { await api('access.verify', { email, code: value }); }
    catch (x) { setCode(''); throw x; }
    navigator.vibrate?.(12);
    go('/acceso/como-entrar', { replace: true });
  });
  const onCode = (v) => { const d = v.replace(/\D/g, '').slice(0, 6); setCode(d); setErr(''); if (d.length === 6) verify(d); };
  const savePassword = (e) => { e.preventDefault(); run(async () => { await api('access.password', { password }); done(); }); };
  const linkGoogle = () => run(async () => { await api('auth.google'); done(); });
  const done = () => { remember('acceso-correo', null); remember('acceso-masked', null); go('/alta/1', { replace: true }); };

  if (paso === 'correo') return (
    <Shell>
      <Step eyebrow="Área de socios_" title="Entrar con tu correo_" onBack={() => back('/acceso')}>
        <form className="acceso-form" onSubmit={login} noValidate>
          <Field id="in-mail" label="Correo" type="email" autoComplete="email" inputMode="email" autoCapitalize="off" value={email} onChange={typeEmail} />
          <Field id="in-pass" label="Contraseña" type="password" autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setErr(''); }} err={err}
            aside={<a className="link-btn" href={JUNTA_MAIL}>¿La has olvidado?</a>} />
          <Primary busy={busy} busyText="Entrando…">Entrar</Primary>
          <p className="acceso-demo">Demo: alvaro.carpintero@alumnos.uc3m.es · start2026</p>
        </form>
      </Step>
    </Shell>
  );

  if (paso === 'activar') return (
    <Shell>
      <Step eyebrow="Ya era socio_" title="Activa tu cuenta_" onBack={() => back('/acceso')}>
        <form className="acceso-form" onSubmit={activate} noValidate>
          {!notFound && <p className="t-intro">Escribe el correo que diste al apuntarte a Start. Te mandamos un código de 6 cifras.</p>}
          <Field id="ac-mail" label="Tu correo de Start" type="email" autoComplete="email" inputMode="email" autoCapitalize="off" value={email} onChange={typeEmail}
            err={notFound ? 'No encontramos un socio con este correo. Prueba con el que diste al apuntarte.' : err} />
          <Primary busy={busy} busyText="Enviando…">{notFound ? 'Probar con otro correo' : 'Enviarme el código'}</Primary>
          {notFound && <div className="acceso-btns"><a className="btn btn--block btn-glass press" href={JUNTA_MAIL}><Icon name="mail" size={20} /> Escribir a la Junta</a></div>}
          <p className="acceso-demo">Demo: lucia.martin@alumnos.uc3m.es (socio de antes) o nora.prieto@alumnos.uc3m.es (pagó).</p>
        </form>
      </Step>
    </Shell>
  );

  if (paso === 'codigo') return (
    <Shell>
      <Step eyebrow="Ya era socio_" title="Revisa tu correo_" onBack={() => back('/acceso/activar')}>
        <div className="acceso-form">
          <p className="t-intro">Hemos mandado un código a <b>{masked}</b>. Caduca en 10 minutos.</p>
          <label className="sr-only" htmlFor="ac-code">Código de 6 cifras</label>
          <div className={`otp ${err ? 'is-err' : ''}`} onClick={() => document.getElementById('ac-code')?.focus()}>
            <input id="ac-code" className="otp-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => onCode(e.target.value)} autoFocus aria-invalid={err ? true : undefined} aria-describedby={err ? 'ac-code-e' : undefined} />
            {Array.from({ length: 6 }, (_, i) => <span key={i} className={`otp-box ${i === code.length ? 'is-cur' : ''} ${code[i] ? 'is-full' : ''}`} aria-hidden="true">{code[i] ?? ''}</span>)}
          </div>
          {err && <p id="ac-code-e" className="err" role="alert">{err}</p>}
          {note && <p className="t-hint" role="status">{note}</p>}
          <div className="otp-links">
            <button type="button" className="link-btn press" onClick={() => back('/acceso/activar')}>Cambiar correo</button>
            <button type="button" className="link-btn press" onClick={() => activate()} disabled={busy}>Reenviar código</button>
          </div>
          <Primary type="button" busy={busy} busyText="Comprobando…" onClick={() => code.length === 6 ? verify(code) : setErr('Escribe las 6 cifras del código.')}>Comprobar</Primary>
          {demoCode && <p className="acceso-demo">Demo: el código es <b className="num">{demoCode}</b></p>}
        </div>
      </Step>
    </Shell>
  );

  if (paso === 'como-entrar') return (
    <Shell>
      <Step eyebrow="Correo comprobado_" title="¿Cómo quieres entrar?_" onBack={() => back('/acceso/activar')}>
        <form className="acceso-form" onSubmit={savePassword} noValidate>
          <div className="acceso-btns"><button type="button" className="btn btn--block btn-apple-w press" onClick={linkGoogle} disabled={busy}><GoogleG /> Continuar con Google</button></div>
          <p className="or">o</p>
          <Field id="ce-pass" label="Crea una contraseña" type="password" autoComplete="new-password" value={password} onChange={(e) => { setPassword(e.target.value); setErr(''); }} hint="Al menos 8 caracteres." err={err} />
          <Primary busy={busy} busyText="Guardando…">Guardar y seguir</Primary>
        </form>
      </Step>
    </Shell>
  );

  return (
    <Shell>
      <p className="t-mono" style={{ color: 'var(--lime)' }}>Área de socios_</p>
      <h1 className="t-display acceso-h">Somos gente haciendo cosas_</h1>
      <div className="acceso-btns">
        <button className="btn btn--block btn-apple-w press" onClick={loginGoogle} disabled={busy}><GoogleG /> Continuar con Google</button>
        <a className="btn btn--block btn-glass press" href="#/acceso/correo"><Icon name="mail" size={20} /> Entrar con tu correo</a>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <p className="acceso-join">¿Ya eras socio y es tu primera vez?<a href="#/acceso/activar">Activa tu cuenta</a></p>
      <p className="acceso-join">¿Aún no eres socio?<a href="#/hazte-socio">Hazte socio</a></p>
    </Shell>
  );
}

// ---------- Camino 1: después de pagar en Stripe ----------
export function CrearCuenta({ params = {} }) {
  const { api } = useApp();
  const [status, setStatus] = useState(null); // null = preguntando
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const check = async () => {
    setBusy(true);
    try { const s = await api('checkout.status'); setStatus(s); if (s.email) setEmail((e) => e || s.email); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  useEffect(() => { check(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Mientras el webhook de Stripe no confirma, se vuelve a preguntar cada 3 s (máx. un minuto).
  const tries = useRef(0);
  useEffect(() => {
    if (!status || status.paid || tries.current >= 20) return;
    const t = setTimeout(() => { tries.current += 1; check(); }, 3000);
    return () => clearTimeout(t);
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps
  const create = async (input) => {
    setBusy(true); setErr('');
    try { await api('account.create', input); go('/alta/1', { replace: true }); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  if (!status?.paid) return (
    <Shell>
      <p className="t-mono" style={{ color: 'var(--lime)' }}>Un momento_</p>
      <h1 className="t-display acceso-h" aria-live="polite">Confirmando tu pago_</h1>
      <p className="t-intro">Stripe ya lo ha cobrado y nos está avisando. Suele tardar unos segundos.</p>
      <Primary type="button" busy={busy} busyText="Comprobando…" onClick={check}>Reintentar</Primary>
      <p className="acceso-note">¿Tarda más de un minuto? Escribe a la Junta con tu correo del pago.</p>
    </Shell>
  );

  if (params.paso === 'correo') return (
    <Shell>
      <Step eyebrow="Pago confirmado_" title="Crea tu cuenta_" onBack={() => back('/crear-cuenta')}>
        <form className="acceso-form" onSubmit={(e) => { e.preventDefault(); create({ email, password }); }} noValidate>
          <Field id="cc-mail" label="Correo" type="email" autoComplete="email" inputMode="email" autoCapitalize="off" value={email} onChange={(e) => { setEmail(e.target.value); setErr(''); }} hint="Es el del pago. Puedes usar otro si quieres." />
          <Field id="cc-pass" label="Contraseña" type="password" autoComplete="new-password" value={password} onChange={(e) => { setPassword(e.target.value); setErr(''); }} hint="Al menos 8 caracteres." err={err} />
          <Primary busy={busy} busyText="Creando…">Crear cuenta</Primary>
        </form>
      </Step>
    </Shell>
  );

  return (
    <Shell>
      <p className="t-mono" style={{ color: 'var(--lime)' }}>Pago confirmado_</p>
      <h1 className="t-display acceso-h">Crea tu cuenta_</h1>
      <div className="acceso-btns">
        <button className="btn btn--block btn-apple-w press" onClick={() => create({ email, google: true })} disabled={busy}><GoogleG /> Continuar con Google</button>
        <a className="btn btn--block btn-glass press" href="#/crear-cuenta/correo"><Icon name="mail" size={20} /> Crear con tu correo</a>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <p className="acceso-note">Tu cuenta queda unida al pago que acabas de hacer.</p>
    </Shell>
  );
}

// ---------- Los dos caminos: perfil inicial ----------
const DEPARTMENTS = ['Eventos', 'IT', 'Legal', 'Marketing', 'RRHH'];
const COURSES = ['1.º', '2.º', '3.º', '4.º', '5.º', '6.º'];
const INTERESTS = ['Startups', 'Marketing', 'Diseño', 'Tecnología', 'Finanzas', 'Impacto social', 'Producto', 'Ventas', 'IA', 'Legal'];
// [clave, nombre para la barra, título, subtítulo, obligatorio]
const ALL_STEPS = [
  ['datos', 'Tus datos', 'Tus datos_', 'Para tu carné y para que la Junta pueda contactarte.', true],
  ['estudios', 'Tus estudios', '¿Qué estudias?_', 'Para tu carné y para encontrar gente de tu carrera.', true],
  ['departamento', 'Tu departamento', 'Tu departamento_', '¿En qué parte de Start vas a echar una mano?', true],
  ['sobre', 'Sobre ti', 'Sobre ti_', 'Es lo primero que verá la gente en Comunidad.', false],
  ['personalidad', 'Personalidad', '¿Cuál es tu personalidad?_', null, false],
  ['enlaces', 'Enlaces y CV', 'Tus enlaces y tu CV_', 'Para que te encuentren fuera del panel.', false],
  ['privacidad', 'Privacidad', 'Tu privacidad_', 'Último paso: decide quién ve tu perfil.', true],
];
const EMPTY = { firstName: '', lastName: '', phone: '', university: '', career: '', course: '', department: '', photo: false, bio: '', looking: 'Busco', lookingText: '', interests: [], type: '', linkedin: '', instagram: '', web: '', other: '', cv: null, gente: true, privacy: false, news: false };

export function Alta({ params = {} }) {
  const { api, me, refreshMe, celebrate } = useApp();
  const [prefill, setPrefill] = useState(null);
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState('');
  const [linkErr, setLinkErr] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('alta.prefill').then((r) => setPrefill(r.prefill)).catch((x) => setErr(x.message)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k) => (e) => { setF((x) => ({ ...x, [k]: e?.target ? e.target.value : e })); setErr(''); setLinkErr((x) => (x[k] ? { ...x, [k]: '' } : x)); };

  // El paso del departamento solo existe para los starters: los socios no lo ven (van «de 6»).
  const steps = ALL_STEPS.filter(([k]) => k !== 'departamento' || prefill?.title === 'starter');
  const listo = params.paso === 'listo';
  const n = Math.min(Math.max(Number(params.paso) || 1, 1), steps.length);
  const [key, label, title, sub, required] = steps[n - 1];

  const prev = useRef(n);
  const dir = n >= prev.current ? 'fwd' : 'back';
  prev.current = n;
  const box = useRef(null);
  useEffect(() => { box.current?.querySelector('h1')?.focus({ preventScroll: true }); }, [n, listo]);

  const missing = key === 'datos' ? (!f.firstName.trim() ? 'tu nombre' : !f.lastName.trim() ? 'tus apellidos' : !normalizePhone(f.phone) ? 'un teléfono válido (con prefijo, p. ej. +34)' : null)
    : key === 'estudios' ? (!f.university ? 'tu universidad' : !f.career.trim() ? 'tu carrera' : !f.course ? 'tu curso' : null)
    : key === 'departamento' ? (!f.department ? 'elegir tu departamento' : null)
    : key === 'privacidad' ? (!f.privacy ? 'aceptar la política de privacidad' : null) : null;

  const next = async () => {
    if (missing || busy) return;
    // Enlaces: se les añade https:// (y se quita la @ de Instagram) antes de seguir. Si aun así no valen,
    // el error sale debajo del campo y no se avanza: la base de datos los rechazaría al terminar.
    if (key === 'enlaces') {
      const { values, errors } = normalizeProfileLinks({ linkedin: f.linkedin, instagram: f.instagram, web: f.web, other: f.other });
      setF((x) => ({ ...x, ...values }));
      setLinkErr(errors);
      if (Object.keys(errors).length) return;
    }
    if (n < steps.length) return go(`/alta/${n + 1}`, { replace: true });
    setBusy(true); setErr('');
    try {
      await api('alta.finish', { ...f, looking: f.lookingText.trim() ? { kind: f.looking, text: f.lookingText.trim() } : null });
      await refreshMe();
      go('/alta/listo', { replace: true });
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const enter = () => {
    go('/inicio', { replace: true });
    celebrate({ kind: 'welcome', title: '¡Bienvenido a Start!', text: 'Tu carné ya está activo. Ve a un evento y te llegará tu primer sello.' });
  };

  if (listo) return (
    <main className="alta" ref={box}>
      <div className="steps" aria-hidden="true">{steps.map(([k]) => <i key={k}><b className="on" /></i>)}</div>
      <div className="alta-step alta-step--fwd" style={{ marginTop: 12 }}>
        <p className="t-mono" style={{ color: 'var(--brand-text)' }}>Todo listo</p>
        <h1 className="t-display" style={{ fontSize: 40 }} tabIndex={-1}>Tu carné está listo_</h1>
        <Carne person={me} own />
        <p className="t-soft">En cada evento, escanea el QR de la puerta: sumas los puntos y te llevas el sello al momento.</p>
      </div>
      <div className="alta-cta"><button className="btn btn--block btn--lime btn-next press" onClick={enter}>Entrar en Start <Icon name="arrow-right" size={18} /></button></div>
    </main>
  );

  if (!prefill) return <main className="alta" aria-busy="true">{err && <p className="err" role="alert">{err}</p>}</main>;

  return (
    <main className="alta" ref={box}>
      <div className="steps" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={n} aria-label={`Paso ${n} de ${steps.length}: ${label}`}>
        {steps.map(([k], i) => <i key={k}><b className={i < n ? 'on' : ''} /></i>)}
      </div>
      <div className="alta-top">
        {n > 1 ? <button className="alta-back press" onClick={() => go(`/alta/${n - 1}`, { replace: true })}><Icon name="arrow-left" size={18} /> Atrás</button> : <span className="t-mono" style={{ color: 'var(--brand-text)' }}>Paso 1 de {steps.length}</span>}
        <span className="t-soft" style={{ fontSize: 13 }}>{required ? 'Obligatorio' : 'Opcional: puedes dejarlo vacío'}</span>
      </div>
      <div key={key} className={`alta-step alta-step--${dir}`}>
        {n > 1 && <p className="t-mono" style={{ color: 'var(--brand-text)' }}>Paso {n} de {steps.length}</p>}
        <h1 className="t-display" style={{ fontSize: 40 }} tabIndex={-1}>{title}</h1>
        {sub && <p className="t-soft">{sub}</p>}

        {key === 'datos' && <>
          <div className="alta-2col">
            <Field id="a-n" label="Nombre" autoComplete="given-name" value={f.firstName} onChange={set('firstName')} />
            <Field id="a-ap" label="Apellidos" autoComplete="family-name" value={f.lastName} onChange={set('lastName')} />
          </div>
          <Field id="a-t" label="Teléfono" type="tel" autoComplete="tel" inputMode="tel" placeholder="+34 612 345 678" value={f.phone} onChange={set('phone')} hint="Solo lo ven la Junta y tú." />
          <Locked id="a-m" label="Correo de Start" value={prefill.email} hint="Es con el que te diste de alta. Si cambia, avisa a la Junta." />
          <Locked id="a-ti" label="Tipo de socio" value={prefill.title === 'starter' ? 'Starter' : 'Socio'} hint="Lo asigna la Junta." />
        </>}

        {key === 'estudios' && <>
          <div className="field"><label htmlFor="a-u">Universidad</label><select id="a-u" className="input" value={f.university} onChange={set('university')}><option value="" disabled>Elige tu universidad</option>{UNIVERSIDADES.map((g) => <optgroup key={g.grupo} label={g.grupo}>{g.nombres.map((x) => <option key={x} value={x}>{x}</option>)}</optgroup>)}</select></div>
          <Field id="a-c" label="Carrera" value={f.career} onChange={set('career')} />
          <div className="field"><span className="field-label" id="a-cu">Curso</span><div className="pills" role="radiogroup" aria-labelledby="a-cu">{COURSES.map((c) => <button key={c} type="button" role="radio" aria-checked={f.course === c} className="pill press" onClick={() => set('course')(c)}>{c}</button>)}</div></div>
        </>}

        {key === 'departamento' && <>
          <div className="card set-card" role="radiogroup" aria-label="Departamento">
            {DEPARTMENTS.map((d) => <label key={d} className="set-row alta-radio"><span className="grow"><span className="set-label">{d}</span></span><input type="radio" name="dep" value={d} checked={f.department === d} onChange={() => set('department')(d)} /></label>)}
          </div>
          <p className="set-foot">Solo los starters eligen aquí su departamento. A responsables y Junta se lo pone la Junta. Para cambiarlo luego, pídeselo a la Junta.</p>
        </>}

        {key === 'sobre' && <>
          <button type="button" className={`photo-drop press ${f.photo ? 'is-done' : ''}`} onClick={async () => { await api('photo.upload'); setF((x) => ({ ...x, photo: true })); navigator.vibrate?.(10); }}>
            {f.photo ? <span className="photo-ok"><Avatar person={{ ...me, initials: initials(f) }} size={120} /><span className="photo-check"><Icon name="check" size={18} stroke={3} /></span></span> : <span className="photo-empty"><Icon name="camera" size={34} /></span>}
            <span><Icon name="camera" size={18} /> {f.photo ? 'Cambiar foto' : 'Hacer o subir una foto'}</span>
          </button>
          <Field id="a-b" label="Una frase sobre ti" maxLength={90} value={f.bio} onChange={set('bio')} aside={<span className="t-soft" style={{ fontSize: 12 }} aria-hidden="true">{f.bio.length}/90</span>} />
          <div className="field"><span className="field-label" id="a-lk">Ahora mismo</span>
            <div className="pills" role="radiogroup" aria-labelledby="a-lk">{['Busco', 'Ofrezco'].map((x) => <button key={x} type="button" role="radio" aria-checked={f.looking === x} className="pill press" onClick={() => set('looking')(x)}>{x}</button>)}</div>
            <input className="input" aria-label={f.looking === 'Busco' ? 'Qué buscas' : 'Qué ofreces'} placeholder={f.looking === 'Busco' ? 'Equipo para el próximo Start Camp' : 'Ayuda con diseño, contactos…'} value={f.lookingText} onChange={set('lookingText')} />
          </div>
          <div className="field"><span className="field-label" id="a-in">Te interesa</span>
            <div className="pills pills--wrap" role="group" aria-labelledby="a-in">{INTERESTS.map((x) => <button key={x} type="button" aria-pressed={f.interests.includes(x)} className="pill press" onClick={() => set('interests')(f.interests.includes(x) ? f.interests.filter((y) => y !== x) : [...f.interests, x])}>{x}</button>)}</div>
          </div>
        </>}

        {key === 'personalidad' && <>
          <p className="t-soft">Sale en tu perfil y en el mapa de personalidades. ¿No sabes el tuyo? <a href="https://www.16personalities.com/es/test-de-personalidad" target="_blank" rel="noreferrer" style={{ color: 'var(--brand-text)', fontWeight: 600 }}>Haz el test</a>.</p>
          <div className="type-picker">
            {FAMILIES.map((fam) => (
              <div key={fam.id} className={`family bg-${fam.color}`} style={{ padding: 12 }}>
                <p className="t-mono">{fam.name}</p>
                <div className="types">{fam.codes.map((c) => <button key={c} type="button" className="type press" aria-pressed={f.type === c} aria-current={f.type === c ? 'true' : undefined} onClick={() => set('type')(f.type === c ? '' : c)} title={TYPE_NAMES[c]}>{c}</button>)}</div>
              </div>
            ))}
          </div>
        </>}

        {key === 'enlaces' && <>
          <Field id="a-li" label="LinkedIn" type="url" inputMode="url" autoCapitalize="off" placeholder="linkedin.com/in/…" value={f.linkedin} onChange={set('linkedin')} err={linkErr.linkedin} />
          <div className="alta-2col">
            <Field id="a-ig" label="Instagram" autoCapitalize="off" placeholder="@usuario" value={f.instagram} onChange={set('instagram')} err={linkErr.instagram} />
            <Field id="a-w" label="Web" inputMode="url" autoCapitalize="off" placeholder="tuweb.com" value={f.web} onChange={set('web')} err={linkErr.web} />
          </div>
          <Field id="a-o" label="Otro enlace" inputMode="url" autoCapitalize="off" placeholder="Portfolio, GitHub…" value={f.other} onChange={set('other')} err={linkErr.other} />
          <CvPicker cv={f.cv} onChange={(cv) => setF((x) => ({ ...x, cv }))} />
        </>}

        {key === 'privacidad' && <>
          <div className="card set-card"><label className="set-row"><span className="grow"><span className="set-label">Aparecer en Gente</span><span className="set-hint">Los demás socios verán tu perfil, tu frase, tus enlaces y tu CV. Tu correo y tu teléfono, nunca.</span></span><input type="checkbox" className="switch" role="switch" checked={f.gente} onChange={(e) => set('gente')(e.target.checked)} /></label></div>
          <label className="alta-check"><input type="checkbox" checked={f.privacy} onChange={(e) => set('privacy')(e.target.checked)} /><span>He leído y acepto la <a href="/privacidad" target="_blank" rel="noreferrer">política de privacidad</a>.</span></label>
          <label className="alta-check t-soft"><input type="checkbox" checked={f.news} onChange={(e) => set('news')(e.target.checked)} /><span>Quiero recibir novedades de Start por correo.</span></label>
          <p className="t-soft" style={{ fontSize: 14 }}>Al pulsar «Terminar» se crea tu cuenta, válida hasta el 31 de agosto de 2027.</p>
        </>}
      </div>
      <div className="alta-cta">
        {err && <p className="err" role="alert">{err}</p>}
        {missing && <p className="alta-missing">Falta {missing} para seguir.</p>}
        <button className="btn btn--block btn--primary btn-next press" onClick={next} disabled={Boolean(missing) || busy}>{busy ? 'Creando tu cuenta…' : n === steps.length ? 'Terminar' : 'Seguir'} <Icon name="arrow-right" size={18} /></button>
      </div>
    </main>
  );
}

const initials = (f) => ((f.firstName[0] ?? '') + (f.lastName[0] ?? '')).toUpperCase() || '·';

function Locked({ id, label, value, hint }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-locked"><input id={id} className="input" value={value} readOnly aria-describedby={`${id}-h`} /><Icon name="lock" size={18} /></div>
      <p id={`${id}-h`} className="field-hint">{hint}</p>
    </div>
  );
}

// CV opcional: PDF de hasta 5 MB. Lo ven los demás socios en tu perfil (decisión 0009).
function CvPicker({ cv, onChange }) {
  const input = useRef(null);
  const [err, setErr] = useState('');
  const pick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) return setErr('Tiene que ser un PDF.');
    if (file.size > 5 * 1024 * 1024) return setErr('Pesa más de 5 MB. Prueba a exportarlo más ligero.');
    setErr(''); onChange({ name: file.name, size: `${Math.max(1, Math.round(file.size / 1024))} KB`, updated: 'hoy' });
  };
  return (
    <div className="field">
      <span className="field-label" id="a-cv">Tu CV · opcional</span>
      <input ref={input} type="file" accept="application/pdf,.pdf" hidden onChange={pick} />
      {cv ? (
        <div className="cv-row"><Icon name="file" size={20} /><span className="grow"><b>{cv.name}</b><span className="t-soft"> · {cv.size}</span></span><button type="button" className="link-btn press" onClick={() => onChange(null)}>Quitar</button></div>
      ) : (
        <button type="button" className="photo-drop press cv-drop" aria-describedby="a-cv-h" onClick={() => input.current?.click()}><span><Icon name="upload" size={18} /> Subir CV en PDF</span></button>
      )}
      {err ? <p className="err" role="alert">{err}</p> : <p id="a-cv-h" className="field-hint">Hasta 5 MB. Si lo subes, lo verán los demás socios en tu perfil. Lo puedes quitar cuando quieras.</p>}
    </div>
  );
}

// Logo de Google para el botón de acceso (según su guía de marca para "Sign in with Google").
const GoogleG = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);
