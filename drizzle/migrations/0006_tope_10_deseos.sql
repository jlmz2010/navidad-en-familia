CREATE OR REPLACE FUNCTION public.guardar_deseo(p_clave text, p_persona text, p_id uuid, p_titulo text, p_nivel text, p_link text, p_nota text)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v text:=public._validar(p_clave,p_persona); n int; dist int; rid uuid; enlace text:=nullif(btrim(p_link),'');
BEGIN
 PERFORM 1 FROM public.circulos WHERE id='00000000-0000-0000-0000-000000000001'::uuid FOR UPDATE;
 PERFORM pg_advisory_xact_lock(hashtextextended('00000000-0000-0000-0000-000000000001:'||lower(v),0));
 IF enlace IS NOT NULL AND enlace !~* '^https?://[^[:space:]/\\?#]+([/?#][^[:space:]\\]*)?$' THEN RAISE EXCEPTION 'LINK_INVALIDO'; END IF;
 IF p_id IS NULL THEN
  INSERT INTO public.deseos(persona,titulo,nivel,link,nota) VALUES(v,btrim(p_titulo),p_nivel,enlace,nullif(btrim(p_nota),'')) RETURNING id INTO rid;
 ELSE
  UPDATE public.deseos SET titulo=btrim(p_titulo),nivel=p_nivel,link=enlace,nota=nullif(btrim(p_nota),'')
  WHERE id=p_id AND circulo_id='00000000-0000-0000-0000-000000000001'::uuid AND lower(btrim(persona))=lower(v) RETURNING id INTO rid;
  IF rid IS NULL THEN RAISE EXCEPTION 'NO_ENCONTRADO'; END IF;
 END IF;
 SELECT count(*),count(DISTINCT nivel) INTO n,dist FROM public.deseos WHERE circulo_id='00000000-0000-0000-0000-000000000001'::uuid AND lower(btrim(persona))=lower(v);
 IF p_id IS NULL AND n>10 THEN RAISE EXCEPTION 'MAXIMO_10'; END IF;
 IF (n<=3 AND dist<>n) OR (n>3 AND dist<>3) THEN RAISE EXCEPTION 'FALTA_NIVEL'; END IF;
 RETURN rid;
END $function$;

CREATE OR REPLACE FUNCTION public.guardar_deseo_c(p_codigo text, p_pin text, p_persona text, p_id uuid, p_titulo text, p_nivel text, p_link text, p_nota text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
DECLARE r jsonb; cid uuid; v text; rid uuid; n int; dist int; enlace text:=nullif(btrim(p_link),'');
BEGIN
 r:=public._validar_c(p_codigo,p_pin,p_persona);
 IF NOT (r->>'ok')::boolean THEN RETURN r; END IF;
 cid:=(r->>'circulo_id')::uuid; v:=r->>'persona';
 PERFORM pg_advisory_xact_lock(hashtextextended(cid::text||':'||lower(v),0));
 IF p_nivel IS NULL OR p_nivel NOT IN ('sin_costo','muy_barato','normal') THEN RETURN jsonb_build_object('ok',false,'error','FALTA_NIVEL'); END IF;
 IF p_titulo IS NULL OR char_length(btrim(p_titulo)) NOT BETWEEN 1 AND 120 THEN RETURN jsonb_build_object('ok',false,'error','TITULO_INVALIDO'); END IF;
 IF char_length(btrim(p_nota))>300 THEN RETURN jsonb_build_object('ok',false,'error','NOTA_INVALIDA'); END IF;
 IF enlace IS NOT NULL AND (char_length(enlace)>500 OR enlace !~* '^https?://[^[:space:]/\\?#]+([/?#][^[:space:]\\]*)?$') THEN RETURN jsonb_build_object('ok',false,'error','LINK_INVALIDO'); END IF;
 BEGIN
  IF p_id IS NULL THEN
   INSERT INTO public.deseos(circulo_id,persona,titulo,nivel,link,nota) VALUES(cid,v,btrim(p_titulo),p_nivel,enlace,nullif(btrim(p_nota),'')) RETURNING id INTO rid;
  ELSE
   UPDATE public.deseos SET titulo=btrim(p_titulo),nivel=p_nivel,link=enlace,nota=nullif(btrim(p_nota),'')
   WHERE id=p_id AND circulo_id=cid AND lower(btrim(persona))=lower(v) RETURNING id INTO rid;
   IF rid IS NULL THEN RETURN jsonb_build_object('ok',false,'error','NO_ENCONTRADO'); END IF;
  END IF;
  SELECT count(*),count(DISTINCT nivel) INTO n,dist FROM public.deseos WHERE circulo_id=cid AND lower(btrim(persona))=lower(v);
  IF p_id IS NULL AND n>10 THEN RAISE EXCEPTION 'MAXIMO_10'; END IF;
  IF (n<=3 AND dist<>n) OR (n>3 AND dist<>3) THEN RAISE EXCEPTION 'FALTA_NIVEL'; END IF;
 EXCEPTION WHEN raise_exception THEN RETURN jsonb_build_object('ok',false,'error',SQLERRM);
 WHEN check_violation THEN RETURN jsonb_build_object('ok',false,'error','DATOS_INVALIDOS');
 END;
 RETURN jsonb_build_object('ok',true,'id',rid);
END $function$;