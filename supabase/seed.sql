-- Panel de socios · Start UC3M
-- Datos de ejemplo para desarrollo. NO es una migración y NO se ejecuta en producción.
-- Son las personas, eventos y ofertas inventados del prototipo (src/panel/demo/data.js).
--
--   · 18 cuentas ficticias <nombre>@example.com, SIN contraseña: nadie puede entrar con ellas
--     hasta que se les ponga una (ver docs/guias/datos-de-ejemplo.md).
--   · Las fechas se desplazan para que el «hoy» del prototipo (21/11/2026) sea el día en que
--     se ejecuta este archivo: siempre hay eventos pasados, uno con el check-in abierto hoy y futuros.
--   · Casos para probar permisos: ivan tiene el perfil oculto y paula la cuota caducada.
--   · No toca whatsapp_migration.
-- Se ejecuta una sola vez sobre una base sin datos de ejemplo.

do $seed$
declare
  j jsonb := $j${"u":["Universidad Autónoma de Madrid","Universidad Carlos III de Madrid","Universidad Complutense de Madrid","Universidad de Alcalá","Universidad Nacional de Educación a Distancia (UNED)","Universidad Politécnica de Madrid","Universidad Rey Juan Carlos","CUNEF Universidad","ESIC Universidad","Universidad a Distancia de Madrid (UDIMA)","Universidad Alfonso X el Sabio","Universidad Antonio de Nebrija","Universidad Camilo José Cela","Universidad CEU San Pablo","Universidad Europea de Madrid","Universidad Francisco de Vitoria","Universidad Pontificia Comillas","Universidad Villanueva","UNIE Universidad","Otra universidad"],"p":[["alvaro","Álvaro","Carpintero","starter","IT","Ing. Informática",3,"ENTP","Construyo la web y el área de socios de Start.",null,"https://www.linkedin.com/in/ejemplo","alvaro.cp",["growth","astro"],42,1,0],["lucia","Lucía","Martín","starter","Marketing","ADE",3,"ENFJ","Me interesan el growth y las marcas que empiezan.",null,"https://www.linkedin.com/in/lucia-ejemplo",null,[],101,1,0],["pablo","Pablo","Herrera","socio",null,"Ing. Informática",2,"INTP","Backend, bots y cualquier cosa con datos.","Ofrece: bots y backend","https://www.linkedin.com/in/pablo-ejemplo",null,[],102,1,0],["marta","Marta","Gil","responsable","Legal","Derecho",4,"ISTJ","Contratos de startups y propiedad intelectual.",null,"https://www.linkedin.com/in/marta-ejemplo",null,[],103,1,0],["diego","Diego","Romero","socio",null,"Economía",3,"ESTP","Inversión early stage. Siempre en las cañas.",null,"https://www.linkedin.com/in/diego-ejemplo",null,[],104,1,0],["sara","Sara","Núñez","socio",null,"Diseño",1,"INFP","Ilustración, branding y tipografía.",null,"https://www.linkedin.com/in/sara-ejemplo",null,[],105,1,0],["hugo","Hugo","Blanco","responsable","Eventos","Ing. Industrial",4,"ENTJ","Montando el Start Camp desde el primer día.",null,"https://www.linkedin.com/in/hugo-ejemplo",null,[],106,1,0],["nora","Nora","Prieto","socio",null,"Periodismo",2,"ENFP","Recién llegada. Quiero aprender a contar startups.","Busca: aprender cómo se monta una startup","https://www.linkedin.com/in/nora-ejemplo",null,[],107,1,0],["ivan","Iván","Soler","socio",null,"Matemáticas",1,"INTJ","Modelos, finanzas y ajedrez.","Primer año. Modelos, finanzas y ajedrez.","https://www.linkedin.com/in/ivan-ejemplo",null,[],108,0,0],["elena","Elena","Vidal","socio",null,"ADE + Derecho",2,"ESFJ","Me encanta organizar cosas con gente.","Busca: equipo para el próximo Start Camp","https://www.linkedin.com/in/elena-ejemplo",null,[],109,1,0],["mario","Mario","Ortega","socio",null,"Ing. Telemática",3,"ISTP","Hardware y prototipos rápidos.","Ofrece: prototipos de hardware rápidos","https://www.linkedin.com/in/mario-ejemplo",null,[],110,1,0],["paula","Paula","Torres","socio",null,"Marketing",1,"ENFP","Contenido y redes.","Ofrece: contenido para redes","https://www.linkedin.com/in/paula-ejemplo",null,[],111,1,1],["carla","Carla","Ruiz","starter","IT","Ing. Informática",2,"ENTP","Front y diseño de producto.","Tu equipo · Front y diseño de producto","https://www.linkedin.com/in/carla-ejemplo",null,[],112,1,0],["gema","Gema","Castro","responsable","Marketing","Publicidad",3,"ISFJ","Fotos de todos los eventos (sí, también tuyas).",null,"https://www.linkedin.com/in/gema-ejemplo",null,[],113,1,0],["andres","Andrés","León","responsable","RRHH","Comunicación",2,"ESFP","Entrevistas y bienvenida a la gente nueva.",null,"https://www.linkedin.com/in/andres-ejemplo",null,[],114,1,0],["lidia","Lidia","Wang","junta","Junta","Bellas Artes",4,"INFJ","Brand kit 26/27. Si ves algo lima, fui yo.",null,"https://www.linkedin.com/in/lidia-ejemplo",null,[],115,1,0],["jorge","Jorge","Vela","socio",null,"Ing. Informática",4,"ENTP","Fundando mi primera startup de edtech.","Busca: cofundador/a de negocio","https://www.linkedin.com/in/jorge-ejemplo",null,[],116,1,0],["ines","Inés","Ramos","socio",null,"Física",3,"ENTP","Deep tech y energía.",null,"https://www.linkedin.com/in/ines-ejemplo",null,[],117,1,0]],"e":[["canas-nov","Cañas de noviembre","Las cañas de cada mes: llega quien quiera, se presenta la gente nueva y se cuenta en qué anda cada uno. Escanea el QR del evento en la puerta para sumar los puntos.","Social",10,"2026-11-27","19:30",null,"La Oficina, Getafe","Gratis",null,0,null,"canasNov"],["invest","Start to Invest","Una mañana con fondos y business angels: cómo se decide una inversión, qué miran en un pitch y ronda de preguntas. Plazas limitadas.","Formación",20,"2026-11-30","10:00",null,"Campus de Getafe","Gratis para socios","https://www.eventbrite.es/e/start-to-invest-ejemplo",0,null,"invest"],["podcast-38","Podcast en directo","Grabamos un episodio con público. Al final hay turno de preguntas para la invitada.","Podcast",0,"2026-12-03","18:00",null,"Campus Puerta de Toledo","Gratis",null,0,null,"podcast"],["cena","Cena de Navidad","Cerramos el cuatrimestre todos juntos. Solo socios; la entrada se paga al apuntarte.","Social",0,"2026-12-18","21:00",null,"Madrid centro","25 € socios","https://entradas.startuc3m.es/cena-navidad-ejemplo",1,null,"cena"],["rural","Casa rural","Tres días fuera con la gente de Start: talleres por la mañana, monte por la tarde y cena todos juntos.","Viaje",30,"2027-01-22","17:00","2027-01-24","Sierra de Gredos","79 € socios","https://entradas.startuc3m.es/casa-rural-ejemplo",1,null,"rural27"],["notion","Start Skills: Notion para equipos","Dos horas para montar el Notion de tu equipo: tareas, documentos y bases de datos que se usan de verdad.","Formación",10,"2026-11-21","11:30",null,"Campus de Getafe","Gratis",null,0,null,"notion"],["cafe","Café con founders","Desayuno informal con tres founders que salieron de la UC3M. Pregunta lo que quieras.","Networking",10,"2026-12-01","10:00",null,"Cafetería de Leganés","Gratis",null,0,null,"cafe"],["pitch-dic","Noche de pitch","Cinco proyectos de socios presentan en tres minutos y el público vota. Al final, cervezas.","Pitch",20,"2026-12-10","19:00",null,"Campus Puerta de Toledo","Gratis","https://www.eventbrite.es/e/noche-de-pitch-ejemplo",0,null,"pitchDic"],["after","Afterwork de diciembre","Para cerrar la semana con la gente de Start antes de los exámenes.","Social",0,"2026-12-12","20:00",null,"Madrid centro","Gratis",null,0,null,"after"],["taller-ventas","Taller de ventas para founders","Cómo vender tu idea en cinco minutos: estructura, objeciones y práctica por parejas.","Formación",10,"2026-11-20","18:00",null,"Campus de Getafe","Gratis",null,0,null,"ventas"],["feria","Feria de empleo UC3M","Stand de Start en la feria de empleo de la universidad.","Empleo",0,"2026-11-06","10:00",null,"Campus de Leganés","Gratis",null,0,null,"feria"],["camp","Start Camp","Tres días para pasar de una idea a una demo. 14 proyectos presentados.","Hackathon",30,"2026-11-13","09:00","2026-11-15","Campus de Leganés","Gratis",null,0,"https://drive.google.com/drive/folders/start-camp-2026-ejemplo","camp"],["canas-oct","Cañas de bienvenida","Las primeras cañas del curso.","Social",0,"2026-10-08","19:30",null,"La Oficina, Getafe","Gratis",null,0,null,"canas"],["build","Buildathon","Un día construyendo con IA.","Hackathon",20,"2026-09-26","10:00",null,"Campus de Leganés","Gratis",null,0,null,"build"]],"s":[["ventas","VENTAS","Taller de ventas"],["camp","CAMP","Start Camp"],["build","BUILD","Buildathon"],["skills","SKILLS","Start Skills"],["canas","CAÑAS","Cañas de bienvenida"],["pitch","PITCH","Noche de pitch"],["rural","RURAL","Casa rural"],["next","NEXT","Next Gen Summit"],["invest","INVEST","Start to Invest"],["canasNov","CAÑAS","Cañas de noviembre"],["podcast","PODCAST","Podcast en directo"],["cena","CENA","Cena de Navidad"],["rural27","RURAL","Casa rural"],["feria","FERIA","Feria de empleo"],["notion","SKILLS","Start Skills: Notion"],["cafe","CAFÉ","Café con founders"],["pitchDic","PITCH","Noche de pitch"],["after","AFTER","Afterwork"]],"us":[["alvaro","camp"],["alvaro","build"],["alvaro","canas"],["alvaro","skills"],["alvaro","pitch"],["lucia","camp"],["lucia","build"],["lucia","skills"],["lucia","canas"],["lucia","pitch"],["lucia","rural"],["lucia","next"],["pablo","camp"],["pablo","build"],["marta","camp"],["marta","canas"],["marta","skills"],["diego","camp"],["diego","canas"],["diego","pitch"],["diego","invest"],["sara","camp"],["hugo","camp"],["hugo","build"],["hugo","canas"],["hugo","pitch"],["hugo","rural"],["elena","canas"],["carla","camp"],["carla","build"],["carla","skills"],["gema","camp"],["gema","canas"],["gema","skills"],["gema","pitch"],["andres","camp"],["andres","canas"],["lidia","camp"],["lidia","build"],["lidia","skills"],["lidia","canas"],["lidia","pitch"],["lidia","rural"],["lidia","next"],["lidia","invest"],["jorge","camp"],["jorge","build"],["ines","skills"]],"c":[["fundacion","Fundación Impulso","Becas","#9A5B00"],["racks","Racks Labs","IA","#12123A"],["lumen","Lumen Labs","Startup de marketing","#FF6B35"],["start","Start UC3M","IT","#333399"],["arrayan","Fondo Arrayán","Venture capital","#1D7A4F"],["kilo","Kilo Robotics","Hardware","#12123A"]],"o":[["growth","lumen","Prácticas de growth","practicas","Buscan a alguien de ADE, Marketing o Economía para el equipo de crecimiento: campañas, análisis de datos y pruebas A/B. 20 h a la semana, remunerado y compatible con clases.","Híbrida · Madrid","6 meses","20 h/semana","Remunerada","2026-12-05",["lucia","diego","sara","hugo","marta","pablo","gema","andres","carla","jorge","ines","lidia"]],["astro","start","Desarrollo web con Astro","proyecto","Ayúdanos con la web de Start: páginas nuevas, rendimiento y el área de socios. Aprendes Astro, React y a trabajar con PRs revisadas.","Remoto","3 meses","5 h/semana","Voluntario","2026-12-10",["pablo","carla","jorge","ines"]],["analista","arrayan","Analista de inversión junior","practicas","Análisis de startups en fase semilla: due diligence, modelos financieros y seguimiento de cartera. Perfil de Economía, ADE o Matemáticas.","Presencial · Madrid","6 meses","25 h/semana","Remunerada","2026-12-15",["hugo","ines","jorge","diego","ivan","marta","pablo","lucia","elena"]],["invest","start","Voluntariado Start to Invest","voluntariado","Recepción, acreditaciones y apoyo en las mesas del Start to Invest. Comida incluida y sello del evento.","Campus de Getafe","1 día","6 h","Sello INVEST","2026-11-30",["gema","andres","elena","hugo","lucia","sara","paula"]],["hardware","kilo","Prototipado de hardware","practicas","Electrónica, impresión 3D y pruebas de campo con un equipo de cinco personas.","Leganés","4 meses","20 h/semana","Remunerada","2026-12-20",["mario","pablo"]],["hack-ia","racks","Hackathon de IA para el bien común","hackathon","Equipos de 3 a 5 personas, retos de ONG reales y mentores de la industria. No hace falta saber programar: también se buscan perfiles de negocio y diseño.","Campus de Leganés","2 días","13–14 feb","Premios","2027-02-01",["pablo","carla","lucia"]],["beca-mvp","fundacion","Ayuda para tu primer MVP","beca","Para socios con una idea en marcha: 500 € para construir la primera versión y tres sesiones con un mentor.","Remoto","3 meses","Libre","500 € + mentoría","2027-01-15",["jorge","ines"]]],"st":[["repaso","jorge","Repaso","Tus apuntes convertidos en tests para el examen, por asignatura.","Edtech","Busca gente","#333399"],["ruta","ines","Ruta Campus","Coche compartido entre estudiantes para llegar a Getafe y Leganés.","Movilidad","Abre la beta","#1D7A4F"],["brote","mario","Brote","Huertos en azoteas de oficinas, con sensores que avisan cuándo regar.","Agro","Busca cofundador/a","#9A5B00"],["eco","pablo","Eco","Un agente que resume las actas de las asociaciones de la uni.","IA","Busca gente","#12123A"]],"pt":[["hugo",85],["lucia",70],["lidia",55],["gema",60],["alvaro",50],["carla",45],["andres",40],["marta",30],["jorge",20]],"ck":[["camp","lucia"],["camp","hugo"],["camp","carla"],["camp","alvaro"]]}$j$::jsonb;
  shift int := current_date - date '2026-11-21';
  junta uuid := md5('seed:user:lidia')::uuid;
  r jsonb; x jsonb; uid uuid; eid uuid; cid uuid; sid uuid; i int := 0;
begin
  if exists (select 1 from public.users where email like '%@example.com') then
    raise exception 'Ya hay datos de ejemplo cargados.';
  end if;

  insert into public.universities (name) select jsonb_array_elements_text(j->'u') on conflict (name) do nothing;

  -- Personas: cuenta de acceso (sin contraseña), perfil, membresía y QR personal.
  for r in select * from jsonb_array_elements(j->'p') loop
    i := i + 1;
    uid := md5('seed:user:' || (r->>0))::uuid;
    insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, raw_app_meta_data,
      raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change, email_change_token_new)
    values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', (r->>0) || '@example.com', now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), uid, uid::text, 'email',
      jsonb_build_object('sub', uid::text, 'email', (r->>0) || '@example.com', 'email_verified', true), now(), now(), now());
    insert into public.users (id, member_number, role, title, department, name, surname, email, phone, university_id,
      degree, course_year, bio, looking, interests, linkedin, instagram, personality, profile_visible,
      privacy_accepted_at, privacy_version)
    values (uid, (r->>13)::int,
      case when r->>3 in ('responsable', 'junta') then 'junta' else 'socio' end::public.user_role,
      (r->>3)::public.user_title, r->>4, r->>1, r->>2, (r->>0) || '@example.com', '+346000000' || lpad(i::text, 2, '0'),
      (select id from public.universities where name = 'Universidad Carlos III de Madrid'),
      r->>5, (r->>6)::smallint, r->>8, r->>9, array(select jsonb_array_elements_text(r->12)), r->>10, r->>11,
      (r->>7)::public.personality_type, (r->>14) = '1', now(), 'ejemplo');
    if (r->>15) = '1' then
      insert into public.memberships (user_id, academic_year, plan, amount_cents, status, paid_at, expires_at)
      values (uid, '2025-26', 'estandar', 1500, 'pagada', now() - interval '14 months', current_date - 30);
    else
      insert into public.memberships (user_id, academic_year, plan, amount_cents, status, paid_at, expires_at)
      values (uid, '2026-27', case when r->>3 = 'socio' then 'estandar' else 'starter' end::public.membership_plan,
        case when r->>3 = 'socio' then 1500 else 0 end, 'pagada', now() - interval '60 days', current_date + 250);
    end if;
    insert into public.user_qr_tokens (user_id) values (uid);
  end loop;

  -- Sellos (los que no cuelgan de un evento se quedan sueltos).
  for r in select * from jsonb_array_elements(j->'s') loop
    insert into public.stamps (id, name, description, created_by)
    values (md5('seed:stamp:' || (r->>0))::uuid, r->>1, r->>2, junta);
  end loop;

  -- Eventos, con su sello. El check-in abre 1 h antes y cierra al acabar el día (o el último día).
  for r in select * from jsonb_array_elements(j->'e') loop
    eid := md5('seed:event:' || (r->>0))::uuid;
    insert into public.events (id, slug, name, description, type, status, creator_id, points, date_start, date_end,
      checkin_opens_at, checkin_closes_at, members_only, place, price_label, ticket_url, photos_link)
    values (eid, r->>0, r->>1, r->>2, r->>3, 'publicado', junta, (r->>4)::int,
      (((r->>5)::date + shift) + (r->>6)::time) at time zone 'Europe/Madrid',
      case when r->>7 is not null then (((r->>7)::date + shift) + time '20:00') at time zone 'Europe/Madrid' end,
      (((r->>5)::date + shift) + (r->>6)::time - interval '1 hour') at time zone 'Europe/Madrid',
      ((coalesce(r->>7, r->>5)::date + shift) + time '23:59') at time zone 'Europe/Madrid',
      (r->>11) = '1', r->>8, r->>9, r->>10, r->>12);
    update public.stamps set event_id = eid where id = md5('seed:stamp:' || (r->>13))::uuid;
  end loop;

  -- Check-ins reales (con sus puntos y su sello), como si hubieran escaneado el QR.
  for r in select * from jsonb_array_elements(j->'ck') loop
    uid := md5('seed:user:' || (r->>1))::uuid; eid := md5('seed:event:' || (r->>0))::uuid;
    insert into public.checkins (user_id, event_id, created_at)
    values (uid, eid, (select date_start from public.events where id = eid)) returning id into cid;
    insert into public.points_ledger (user_id, delta, reason, checkin_id, created_at)
    select uid, e.points, 'evento', cid, e.date_start from public.events e where e.id = eid and e.points > 0;
    insert into public.user_stamps (user_id, stamp_id, checkin_id, awarded_at)
    select uid, s.id, cid, (select date_start from public.events where id = eid) from public.stamps s where s.event_id = eid;
  end loop;

  -- Resto de sellos de cada persona, dados a mano por la Junta.
  insert into public.user_stamps (user_id, stamp_id, awarded_by)
  select md5('seed:user:' || (x.v->>0))::uuid, md5('seed:stamp:' || (x.v->>1))::uuid, junta
  from jsonb_array_elements(j->'us') x(v) on conflict do nothing;

  -- Puntos de este mes, como ajustes de la Junta.
  insert into public.points_ledger (user_id, delta, reason, note, created_by)
  select md5('seed:user:' || (x.v->>0))::uuid, (x.v->>1)::int, 'ajuste_junta', 'Datos de ejemplo: puntos del mes', junta
  from jsonb_array_elements(j->'pt') x(v);

  -- Empresas y ofertas (con enlace externo inventado).
  insert into public.companies (id, name, description, color, created_by)
  select md5('seed:company:' || (x.v->>0))::uuid, x.v->>1, x.v->>2, x.v->>3, junta from jsonb_array_elements(j->'c') x(v);
  for r in select * from jsonb_array_elements(j->'o') loop
    sid := md5('seed:offer:' || (r->>0))::uuid;
    insert into public.offers (id, company_id, author_id, title, kind, description, place, duration, hours, pay,
      closes_at, status, apply_url)
    values (sid, md5('seed:company:' || (r->>1))::uuid, junta, r->>2, (r->>3)::public.offer_kind, r->>4, r->>5, r->>6,
      r->>7, r->>8, (r->>9)::date + shift, 'publicada', 'https://example.com/ofertas/' || (r->>0));
    insert into public.offer_interests (offer_id, user_id)
    select sid, md5('seed:user:' || t)::uuid from jsonb_array_elements_text(r->10) t;
  end loop;

  insert into public.startups (id, founder_id, name, pitch, sector, tag, color)
  select md5('seed:startup:' || (x.v->>0))::uuid, md5('seed:user:' || (x.v->>1))::uuid, x.v->>2, x.v->>3, x.v->>4, x.v->>5, x.v->>6
  from jsonb_array_elements(j->'st') x(v);
end
$seed$;
