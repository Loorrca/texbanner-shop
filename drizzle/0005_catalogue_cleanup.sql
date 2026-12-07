-- One-off cleanup of the live catalogue's customer-upload fields.
-- Option keys were created in the admin and are not known here, so every rule
-- matches on product slug, option type and label only. Products that do not
-- match a rule are left as they are.
--   1. Duplicate fields are dropped (a second upload field, or a second
--      country/text field with the same label). The first one is kept.
--   2. Ready-made articles (national flags, car flags, garlands, etc.) lose
--      the upload field.
--   3. Articles with ready-made designs ("Modèles": Motif 1, Motif 2...) get a
--      « Mon propre design » choice. The upload field is shown, and required,
--      only when that choice is picked.
--   4. The upload stays required only on the "à votre logo" articles.
--      Everywhere else it becomes optional.
DO $$
DECLARE
  no_upload text[] := ARRAY[
    'drapeau-pays', 'drapeau-de-voiture', 'petit-drapeau-en-baton',
    'guirlande-pays', 'guirlande-coloree',
    'oriflamme-drapeau', 'banderole-drapeaux',
    'fanion-salon', 'fanion-brode-avec-support-metallique', 'fanion-table',
    'cadres-sigle-de-la-republique-tunisie', 'cadres-sigle-de-republique-tunisie',
    'ruban-led'
  ];
  keep_required text[] := ARRAY[
    'drapeau-publicitaire', 'guirlande-mixte', 'guirlande-personnalisee',
    'banderole-logo', 'oriflamme-embleme', 'fanion-club'
  ];
  own_value constant text := 'propre-design';
  p record;
  o jsonb;
  c jsonb;
  result jsonb;
  seen text[];
  sig text;
  motif_idx int;
  motif_key text;
  has_upload boolean;
  i int;
BEGIN
  FOR p IN SELECT id, slug, options FROM products WHERE jsonb_typeof(options) = 'array' LOOP
    -- 1 + 2: drop duplicates, and the upload field on ready-made articles
    result := '[]'::jsonb;
    seen := '{}';
    FOR o IN SELECT value FROM jsonb_array_elements(p.options) LOOP
      IF o->>'type' = 'upload' THEN
        IF p.slug = ANY(no_upload) THEN CONTINUE; END IF;
        sig := 'upload';
      ELSIF o->>'type' IN ('country', 'text') THEN
        sig := (o->>'type') || '|' || lower(btrim(coalesce(o->>'labelFr', '')));
      ELSE
        sig := NULL;
      END IF;
      IF sig IS NOT NULL THEN
        IF sig = ANY(seen) THEN CONTINUE; END IF;
        seen := seen || sig;
      END IF;
      result := result || jsonb_build_array(o);
    END LOOP;

    has_upload := EXISTS (SELECT 1 FROM jsonb_array_elements(result) e WHERE e->>'type' = 'upload');

    -- 3: articles with ready-made designs
    motif_idx := NULL;
    IF has_upload AND NOT (p.slug = ANY(keep_required)) THEN
      SELECT e.idx - 1 INTO motif_idx
      FROM jsonb_array_elements(result) WITH ORDINALITY AS e(val, idx)
      WHERE e.val->>'type' = 'select'
        AND (e.val->>'labelFr' ~* '(mod[eè]le|motif|design)'
             OR EXISTS (SELECT 1 FROM jsonb_array_elements(e.val->'choices') ch
                        WHERE ch->>'labelFr' ~* '^\s*(motif|mod[eè]le)'))
      ORDER BY e.idx
      LIMIT 1;
    END IF;

    IF motif_idx IS NOT NULL THEN
      motif_key := result->motif_idx->>'key';
      IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(result->motif_idx->'choices') ch
                     WHERE ch->>'value' = own_value) THEN
        result := jsonb_set(result, ARRAY[motif_idx::text, 'choices'],
          (result->motif_idx->'choices') || jsonb_build_array(jsonb_build_object(
            'value', own_value, 'labelFr', 'Mon propre design', 'labelAr', 'تصميمي الخاص', 'priceDelta', 0)));
      END IF;
      FOR i IN 0 .. jsonb_array_length(result) - 1 LOOP
        IF result->i->>'type' = 'upload' AND NOT (result->i ? 'showIf') THEN
          result := jsonb_set(result, ARRAY[i::text],
            (result->i) || jsonb_build_object('showIf', jsonb_build_object('key', motif_key, 'value', own_value), 'required', true));
        END IF;
      END LOOP;
    ELSIF NOT (p.slug = ANY(keep_required)) THEN
      -- 4: optional everywhere else
      FOR i IN 0 .. jsonb_array_length(result) - 1 LOOP
        IF result->i->>'type' = 'upload' THEN
          result := jsonb_set(result, ARRAY[i::text, 'required'], 'false'::jsonb);
        END IF;
      END LOOP;
    END IF;

    IF result IS DISTINCT FROM p.options THEN
      UPDATE products SET options = result, updated_at = now() WHERE id = p.id;
    END IF;
  END LOOP;
END $$;
