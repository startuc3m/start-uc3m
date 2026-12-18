import Icon from '../ui/Icon.jsx';
import { Avatar, Empty, Load, Skeleton, useApp } from '../ui/pieces.jsx';
import { useApi } from '../router.js';
import { PageTitle } from './comunidad.jsx';

// Gestión de la APP (no de la web). Editar la web (Start Skills, eventos, blog) es cosa
// del gestor de contenidos de la web y va aparte. Aquí solo lo que pasa dentro de la app:
// oportunidades, puntos y personas con su cargo. Reglas de docs/panel-roles.md (PR #87).

// Quién puede hacer qué dentro de la app. Solo hay dos niveles de permisos (users.role):
// socio (socios y starters) y Junta (responsables y Junta). Ver docs/panel-modelo.md.
const MATRIX = [
  ['Usar la app, tener perfil y CV', ['✓', '✓']],
  ['Escanear el QR de un evento y sumar sus puntos', ['✓', '✓']],
  ['Decir «Me interesa» en una oportunidad', ['✓', '✓']],
  ['Publicar oportunidades con su enlace para aplicar', ['', '✓']],
  ['Enseñar el QR de un evento y decidir sus puntos', ['', '✓']],
  ['Poner entradas, miniatura y fotos de los eventos', ['', '✓']],
  ['Moderar perfiles y corregir puntos', ['', '✓']],
];
const COLS = [['Socio', 'Socios y starters'], ['Junta', 'Responsables y Junta']];
export const colOf = (me) => (me.role === 'junta' ? 1 : 0);

export function Gestion() {
  const { me } = useApp();
  const col = colOf(me);
  const actions = [
    me.canPublish && ['plus', 'Publicar una oportunidad', 'Prácticas, proyectos, becas… Con el enlace o el correo donde se aplica.', '#/ofertas/publicar'],
    me.canPublish && ['briefcase', 'Tus oportunidades publicadas', 'Revisa las que siguen abiertas y cuántos las guardaron.', '#/ofertas/mias'],
    me.role === 'junta' && ['qr-code', 'QR de los eventos', 'Abre un evento y pulsa «Enseñar QR del evento» en la puerta. Cada socio lo escanea y suma los puntos al momento.', '#/eventos'],
  ].filter(Boolean);
  const { api } = useApp();
  const sum = useApi(api, 'gestion.summary', {}, []);
  const st = sum.data;
  const stats = st ? [
    st.offers && ['briefcase', st.offers.published, st.offers.published === 1 ? 'oportunidad publicada' : 'oportunidades publicadas', 'Las solicitudes llegan a su web o correo', '#/ofertas/mias'],
    st.checkin && ['qr-code', st.checkin.open, st.checkin.open === 1 ? 'evento con el check-in abierto' : 'eventos con el check-in abierto', 'Desde 1 h antes hasta que acaba el día', '#/eventos'],
  ].filter(Boolean) : [];
  return (
    <>
      <PageTitle eyebrow="Mi perfil" sub="Lo que puedes hacer dentro de la app con tu cargo.">Gestión</PageTitle>
      {stats.length > 0 && (
        <ul className="gest-stats">
          {stats.map(([icon, n, label, sub, href]) => <li key={label}><a className="card gest-stat press" href={href}><span className="gest-ico"><Icon name={icon} size={20} /></span><b className="num">{n}</b><span className="gest-stat-l">{label}</span><span className="t-soft">{sub}</span></a></li>)}
        </ul>
      )}
      <div className="card gest-me">
        <Avatar person={me} size={52} lime />
        <span className="grow"><span className="t-mono t-soft">Tu cargo</span><b>{me.titleLabel}</b></span>
      </div>
      <section className="home-sec" aria-label="Lo que puedes hacer">
        <h2 className="t-h home-h">Lo que puedes hacer</h2>
        {actions.length === 0 ? (
          <p className="card form t-soft">Con tu cargo no hay nada que gestionar: usas la app como todo el mundo. Si necesitas algún permiso, pídeselo a la Junta.</p>
        ) : (
          <ul className="gest-actions">
            {actions.map(([icon, t, sub, href]) => (
              <li key={t}><a className="card gest-action press" href={href}><span className="gest-ico"><Icon name={icon} size={20} /></span><span className="grow"><b>{t}</b><span className="t-soft">{sub}</span></span><Icon name="chevron-right" className="t-soft" /></a></li>
            ))}
          </ul>
        )}
      </section>
      <section className="home-sec" aria-labelledby="matrix-t">
        <h2 id="matrix-t" className="t-h home-h">Quién puede hacer qué</h2>
        <div className="matrix-wrap card">
          <table className="matrix">
            <thead><tr><th scope="col"><span className="sr-only">Acción</span></th>{COLS.map(([c, sub], i) => <th key={c} scope="col" className={i === col ? 'is-me' : ''}>{c}<span className="matrix-sub">{sub}</span>{i === col && <span className="matrix-you">Tú</span>}</th>)}</tr></thead>
            <tbody>
              {MATRIX.map(([label, cells]) => (
                <tr key={label}><th scope="row">{label}</th>{cells.map((v, i) => <td key={i} className={i === col ? 'is-me' : ''}>{v === '✓' ? <Icon name="check" size={16} stroke={3} title="Sí" /> : v ? <span className="matrix-note">{v}</span> : <span className="matrix-no" aria-label="No">·</span>}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="set-foot">Los cargos los cambia la Junta. Editar la web (Start Skills, eventos, blog) va aparte, en el gestor de contenidos de la web.</p>
      </section>
    </>
  );
}
