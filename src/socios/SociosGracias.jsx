import React from 'react';
import './Socios.css';
import { site } from '../lib/site';

/**
 * Pagina de vuelta desde Stripe.
 *
 * Deliberadamente no consulta el estado del pago: quien lo confirma es el
 * webhook, y puede tardar unos segundos. Mostrar aqui "pago confirmado"
 * leyendo la sesion seria adelantarse a la unica fuente de verdad.
 */
export default function SociosGracias() {
  return (
    <div>

      <div className="socios-gracias">
        <div className="socios-gracias__icono" aria-hidden="true">
          ✓
        </div>

        <h1>Pago recibido</h1>

        <p>
          Gracias por hacerte socio de Start UC3M. En cuanto se confirme el pago te llega un
          correo con tu <strong>número de socio</strong>.
        </p>

        <p>
          Mientras, crea tu cuenta del <strong>área de socios</strong>: eventos, puntos, sellos,
          oportunidades y tu carné. Te lleva un minuto.
        </p>

        <div className="socios-gracias__acciones">
          <a href={site.panel.crearCuenta} className="socios-gracias__volver socios-gracias__cuenta">
            Crear mi cuenta del área de socios <span aria-hidden="true">→</span>
          </a>
          <a href="/" className="socios-gracias__volver socios-gracias__secundario">
            Volver al inicio
          </a>
        </div>
      </div>
    </div>
  );
}
