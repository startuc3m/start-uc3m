// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import { slugsVacios } from './src/lib/startskills-vacio.mjs';

// Bloques de Start Skills aún vacíos: llevan noindex y tampoco van al sitemap.
const skillsVacios = await slugsVacios();

// Web 100% estática, sin adaptador: Vercel sirve dist/ y, aparte, las
// funciones de socios de api/ (igual que con la web de CRA). Si hiciera
// falta un endpoint, va en api/ y no en src/pages/api/: con los dos a la
// vez, Vercel no sabe cuál servir.
export default defineConfig({
  // El dominio canónico es www: startuc3m.es redirige a www con un 308.
  site: 'https://www.startuc3m.es',
  output: 'static',
  // react: solo para las páginas de socios y privacidad (src/socios), que
  // vienen de la web anterior y se montan tal cual como islas.
  integrations: [
    // Fuera del sitemap: páginas de paso de socios (vuelta de Stripe, enlace personal)
    // del avatar del Start Camp (enlace personal y su página de error) y el pago
    // de mentorías, que no se enlaza desde la web: se reparte el enlace.
    sitemap({
      filter: (page) =>
        !/\/(socios\/(gracias|telefono)|mentorias(\/gracias)?|eventos\/start-camp\/(avatar|enlace-no-valido))\/?$/.test(page) &&
        !skillsVacios.some((s) => new RegExp(`/eventos/start-skills/${s}/?$`).test(page)) &&
        !/\/panel\//.test(page), // área de socios (y su demo): privada
    }),
    react(),
  ],
  vite: {
    plugins: [tailwindcss()],
    // Solo en desarrollo: el confeti se importa bajo demanda y, si Vite lo descubre tarde,
    // recarga la página a mitad de la celebración.
    optimizeDeps: { include: ['canvas-confetti'] },
    // Solo en `npm run dev`: las funciones de api/ las levanta `npm run dev:api`
    // en el 3001. El webhook de Stripe apúntalo directo al 3001, no por aquí.
    server: { proxy: { '/api': 'http://localhost:3001' } },
  },
});
