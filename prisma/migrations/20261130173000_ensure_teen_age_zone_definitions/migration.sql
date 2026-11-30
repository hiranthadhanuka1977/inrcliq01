-- Production can end up with KIDS/ADULT AgeZoneDefinition rows only after legacy
-- TEEN remaps. Signup for ages 13–17 writes TEENS / MATURE_TEENS and fails the FK.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'AgeZone' AND e.enumlabel = 'TEEN'
  ) AND NOT EXISTS (
    SELECT 1
    FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'AgeZone' AND e.enumlabel = 'TEENS'
  ) THEN
    ALTER TYPE "AgeZone" RENAME VALUE 'TEEN' TO 'TEENS';
  END IF;
END $$;

ALTER TABLE "User" DROP CONSTRAINT IF EXISTS "User_ageZone_fkey";

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'AgeZone' AND e.enumlabel = 'TEEN'
  ) AND EXISTS (
    SELECT 1
    FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'AgeZone' AND e.enumlabel = 'TEENS'
  ) THEN
    UPDATE "AgeZoneDefinition"
    SET "zone" = 'TEENS'::"AgeZone"
    WHERE "zone"::text = 'TEEN'
      AND NOT EXISTS (
        SELECT 1 FROM "AgeZoneDefinition" existing WHERE existing."zone"::text = 'TEENS'
      );

    DELETE FROM "AgeZoneDefinition" WHERE "zone"::text = 'TEEN';
  END IF;
END $$;

INSERT INTO "AgeZoneDefinition" (
  "zone",
  "label",
  "iconBadgeKey",
  "description",
  "minAgeInclusive",
  "maxAgeExclusive",
  "sortOrder",
  "updatedAt"
)
SELECT
  seed.zone::"AgeZone",
  seed.label,
  seed.icon_badge_key,
  seed.description,
  seed.min_age,
  seed.max_age,
  seed.sort_order,
  CURRENT_TIMESTAMP
FROM (
  VALUES
    (
      'KIDS',
      'Kids Zone',
      'age-zone-kids',
      'Kids Zone is for ages under 13. It uses the highest protection defaults for younger linked accounts.',
      0,
      13,
      1
    ),
    (
      'TEENS',
      'Teens Zone',
      'age-zone-teens',
      'Teens Zone is for ages 13 through 15. It keeps strong safety defaults while allowing guided teen activity.',
      13,
      16,
      2
    ),
    (
      'MATURE_TEENS',
      'Mature Teens Zone',
      'age-zone-mature-teens',
      'Mature Teens Zone is for ages 16 through 17. It adds more flexibility with tighter rules for adult contact.',
      16,
      18,
      3
    ),
    (
      'ADULT',
      'Adult profile',
      'age-zone-adult',
      'Adult profile is for ages 18 and over. Standard adult messaging and content rules apply.',
      18,
      NULL::integer,
      4
    )
) AS seed(zone, label, icon_badge_key, description, min_age, max_age, sort_order)
WHERE NOT EXISTS (
  SELECT 1
  FROM "AgeZoneDefinition" existing
  WHERE existing."zone"::text = seed.zone
)
AND NOT EXISTS (
  SELECT 1
  FROM "AgeZoneDefinition" existing
  WHERE existing."iconBadgeKey" = seed.icon_badge_key
);

-- If a zone is still missing because its iconBadgeKey is taken by another row,
-- insert with a temporary unique key and then leave labels correct via UPDATE.
INSERT INTO "AgeZoneDefinition" (
  "zone",
  "label",
  "iconBadgeKey",
  "description",
  "minAgeInclusive",
  "maxAgeExclusive",
  "sortOrder",
  "updatedAt"
)
SELECT
  seed.zone::"AgeZone",
  seed.label,
  seed.fallback_icon_badge_key,
  seed.description,
  seed.min_age,
  seed.max_age,
  seed.sort_order,
  CURRENT_TIMESTAMP
FROM (
  VALUES
    (
      'TEENS',
      'Teens Zone',
      'age-zone-teens-ensure',
      'Teens Zone is for ages 13 through 15. It keeps strong safety defaults while allowing guided teen activity.',
      13,
      16,
      2
    ),
    (
      'MATURE_TEENS',
      'Mature Teens Zone',
      'age-zone-mature-teens-ensure',
      'Mature Teens Zone is for ages 16 through 17. It adds more flexibility with tighter rules for adult contact.',
      16,
      18,
      3
    )
) AS seed(zone, label, fallback_icon_badge_key, description, min_age, max_age, sort_order)
WHERE NOT EXISTS (
  SELECT 1
  FROM "AgeZoneDefinition" existing
  WHERE existing."zone"::text = seed.zone
);

UPDATE "AgeZoneDefinition" AS existing
SET
  "label" = seed.label,
  "description" = seed.description,
  "minAgeInclusive" = seed.min_age,
  "maxAgeExclusive" = seed.max_age,
  "sortOrder" = seed.sort_order,
  "updatedAt" = CURRENT_TIMESTAMP
FROM (
  VALUES
    (
      'KIDS',
      'Kids Zone',
      'Kids Zone is for ages under 13. It uses the highest protection defaults for younger linked accounts.',
      0,
      13,
      1
    ),
    (
      'TEENS',
      'Teens Zone',
      'Teens Zone is for ages 13 through 15. It keeps strong safety defaults while allowing guided teen activity.',
      13,
      16,
      2
    ),
    (
      'MATURE_TEENS',
      'Mature Teens Zone',
      'Mature Teens Zone is for ages 16 through 17. It adds more flexibility with tighter rules for adult contact.',
      16,
      18,
      3
    ),
    (
      'ADULT',
      'Adult profile',
      'Adult profile is for ages 18 and over. Standard adult messaging and content rules apply.',
      18,
      NULL::integer,
      4
    )
) AS seed(zone, label, description, min_age, max_age, sort_order)
WHERE existing."zone"::text = seed.zone;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'User_ageZone_fkey'
  ) AND EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'AgeZoneDefinition'
  ) THEN
    BEGIN
      ALTER TABLE "User"
        ADD CONSTRAINT "User_ageZone_fkey"
        FOREIGN KEY ("ageZone") REFERENCES "AgeZoneDefinition"("zone")
        ON DELETE SET NULL ON UPDATE CASCADE;
    EXCEPTION
      WHEN others THEN
        RAISE NOTICE 'User_ageZone_fkey was not added: %', SQLERRM;
    END;
  END IF;
END $$;
