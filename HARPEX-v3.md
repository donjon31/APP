# HARPEX v3

3. november 2026. Det brugerleverede design fra HARPEX-v2.0-unslop.zip erstatter v2-udseendet: halbillede og håndbold, ny onboarding, Geist-typografi, neutrale flader og blå markeringer.

Funktioner og eksisterende storage keys bevares. Der er ikke tilføjet login eller nulstillet brugerdata. Mad, træning, kalender, udvikling, scanner, indkøbsliste, egne programmer og eksport/import bruger fortsat den eksisterende logik.

Designkilder: unslop.css og komponenternes øvrige CSS-filer. Genbyg app.css med `node tests/build-styles.cjs`. Billede og skrifttyper ligger lokalt i img/ og fonts/ og er med i offline-cachen.

Den tidligere v2 er bevaret i Git-historikken ved commit dcfa99b samt i HARPEX-v2-foer-v3-2026-11-03.zip i opdateringsmappen. V1-backuppen er ikke ændret.

Denne ændring publicerer ikke automatisk til GitHub/Vercel. Gennemse og commit/push i GitHub Desktop, repository APP (HARPEX).
