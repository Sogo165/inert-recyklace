# Pravidla projektu inert-recyklace.cz

## Typografie

- Znak U+2014 (em dash, česky "dlouhá pomlčka") je zakázaný úplně všude: v HTML, CSS, textech, meta datech, dokumentaci i v commit zprávách.
- Místo něj se vždy používá spojovník "-" (U+002D).

## Obsah

- Čeština, spisovná a stručná. Žádné marketingové fráze.
- Žádné cookies, sledovací ani reklamní nástroje.
- Statický web bez frameworků. Jediný skript je vlastní `analytics.js` (anonymní Umami).

## Nasazení

- Web neběží na GitHub Pages, ale na vlastním serveru (nginx v kontejneru `web`).
- Po každé změně nasadit:
  `tar -czf site.tgz <soubory>` + `scp site.tgz pve:/tmp/site.tgz` + `ssh pve "deploy-web inert-recyklace < /tmp/site.tgz"`.
- Vždy zkontrolovat živou verzi, ne jen lokální soubor.
