// Enlaces del perfil (LinkedIn, Instagram, web y otro enlace).
// Las reglas son las mismas que pone la base de datos en
// supabase/migrations/20261218135539_panel_enlaces_seguros.sql: si cambian allí, cambian aquí.

export const LINK_RULES = {
  linkedin: {
    re: /^https:\/\/(www\.)?linkedin\.com\//,
    message: 'LinkedIn: pega el enlace de tu perfil, por ejemplo linkedin.com/in/tu-nombre.',
  },
  instagram: {
    re: /^[A-Za-z0-9._]{1,30}$/,
    message: 'Instagram: escribe tu usuario, solo con letras, números, puntos y guiones bajos (hasta 30).',
  },
  web: {
    re: /^https:\/\//,
    message: 'Web: escribe un enlace válido, por ejemplo tuweb.com.',
  },
  other: {
    re: /^https:\/\//,
    message: 'Otro enlace: escribe un enlace válido, por ejemplo github.com/tu-usuario.',
  },
};

// Solo deja pasar enlaces que se pueden pintar como href sin peligro: https: y mailto:.
// Cualquier otra cosa (javascript:, data:, http:, texto suelto) devuelve undefined y no se pinta.
export function safeUrl(value) {
  if (typeof value !== 'string') return undefined;
  const url = value.trim();
  return /^(https:|mailto:)/i.test(url) ? url : undefined;
}

// «linkedin.com/in/x» → «https://linkedin.com/in/x». Si ya trae otro esquema (javascript:, ftp:…)
// se deja igual para que la validación lo rechace. «http://» se pasa a «https://».
// El dominio se pone en minúsculas: «LinkedIn.com» también es válido.
export function withHttps(value) {
  const text = String(value ?? '').trim();
  if (!text) return '';
  let url;
  if (/^http:\/\//i.test(text)) url = `https://${text.slice(7)}`;
  else if (/^https:\/\//i.test(text)) url = `https://${text.slice(8)}`;
  else if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(text)) return text;
  else url = `https://${text.replace(/^\/+/, '')}`;
  return url.replace(/^https:\/\/([^/?#]*)/, (_, host) => `https://${host.toLowerCase()}`);
}

// Instagram se guarda como usuario, sin @ ni enlace.
export function instagramUser(value) {
  return String(value ?? '').trim().replace(/^@/, '');
}

// Prepara los enlaces antes de guardar y dice qué campos siguen sin valer.
// Solo mira los campos que vienen en `input`. Vacío = sin enlace (null en la base de datos).
export function normalizeProfileLinks(input = {}) {
  const values = {};
  const errors = {};
  for (const key of Object.keys(LINK_RULES)) {
    if (!(key in input)) continue;
    const value = key === 'instagram' ? instagramUser(input[key]) : withHttps(input[key]);
    values[key] = value;
    if (value && !LINK_RULES[key].re.test(value)) errors[key] = LINK_RULES[key].message;
  }
  return { values, errors };
}

// Lo que hace la base de datos: rechaza el primer campo que no cumpla su regla.
export function assertProfileLinks(input = {}) {
  for (const key of Object.keys(LINK_RULES)) {
    const value = input[key];
    if (value && !LINK_RULES[key].re.test(value)) throw new Error(LINK_RULES[key].message);
  }
}

// El usuario de LinkedIn (lo que va después de /in/), para el enlace corto de «Tus enlaces».
export function linkedinUser(url) {
  return /linkedin\.com\/in\/([^/?#]+)/.exec(url ?? '')?.[1] ?? '';
}
