# 0008 · Las ofertas enlazan fuera; el panel no es para empresas

- **Estado:** aceptada
- **Fecha:** 17/12/2026

## Contexto
El prototipo trataba cada oferta como un pequeño proceso de selección: quien la publicaba veía la lista de interesados, abría sus CV, los filtraba y recibía un aviso por correo con cada «me interesa».

## Decisión
Quien recibe una oferta (normalmente alguien de la Junta) la publica en el panel con su enlace: una web o un correo. Los socios solicitan la oferta fuera del panel, en ese enlace. El autor no ve quién se interesó, no accede a ningún CV y no recibe avisos. «Me interesa» queda como marcador personal de cada socio y solo se muestra el recuento.

## Consecuencias
- `offers` gana la columna `apply_url`; `offer_interests` pierde `notified_at`.
- Desaparecen del front la pantalla de interesados, «Ver CV» y «Contactar».
- No hace falta enviar correos desde el panel por las ofertas.
- Qué pasa con el CV del perfil se resuelve en la decisión 0009.
