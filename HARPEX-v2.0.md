# HARPEX v2.0 — 2. november 2026

## En enklere hverdag

- Fire primære menupunkter: I dag, Mad, Træning og Kalender. Profil åbnes via profilknappen øverst.
- I dag viser dagens aktivitet, check-in og madstatus. Syvdagesoversigten er flyttet til kalenderens ekstra oversigter.
- Udvikling har separate visninger for kalorier, vægt og styrke. Periodevalg og eget datointerval bevares.
- Kalender starter med en kompakt ugevisning. Måned er valgfri, og aktiviteter oprettes og redigeres i et modalvindue.
- Øvelser åbnes enkeltvis. Programadministration er adskilt fra logning.
- Profilens formularer er foldet sammen. Mad beholder sin opdeling i Log, Faste, Idéer og Søg.
- AI-demo er tilgængelig fra Profil, ikke hovednavigationen.
- Neutral sort/råhvid med dæmpet blå accent, begge temaer, større trykflader og ingen telefonramme på mobil.

## Data og teknik

Eksisterende storage keys og datafelter bevares. Ingen login eller cloud-synkronisering er tilføjet. Tag gerne en eksportbackup før opdatering.

Styles indlæses gennem app.css. Komponenternes CSS-kildefiler er bevaret; genbyg app.css med `node tests/build-styles.cjs` efter CSS-ændringer. Der er fortsat legacy-renderkode for at bevare de eksisterende funktioner og formularer.

## Kontrol

Testet i Chrome ved 390 × 844 px: navigation, grafer med data, eget datointerval, kalenderoprettelse og redigering, uafhængige træningsfelter, madlog, check-in, eksport/import og genindlæsning. Begge temaer er kontrolleret for side-overflow. Indkøbslistens regressionstest og tests for historik, kategorier og sæsonberegning består.

Ikke testet på fysisk iPhone. ZIP-filen er ikke automatisk publiceret på GitHub eller Vercel.

## Udgivelse

Pak ZIP-filen ud, og upload indholdet til den projektrod på GitHub, som Vercel bruger. Appens index.html skal ligge i projektroden, ikke inde i endnu en indpakningsmappe.
