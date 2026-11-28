# inert-recyklace.cz

Statická stránka - rozpracováno.

- `index.html` - úvodní stránka
- `ochrana-osobnich-udaju.html` - zásady ochrany osobních údajů
- `analytics.js` - měření návštěvnosti (Umami), společný pro obě stránky
- `404.html`, `favicon*`, `og-image.png`, `robots.txt`, `sitemap.xml` - doplňky

## Hosting

Web **neběží na GitHub Pages**, ale na vlastním serveru:

- **CT103 `web`** na domácím Proxmoxu (`10.99.0.30`), dokument root `/srv/www/inert-recyklace`
- nginx + PHP 8.4 (statický web, PHP se nepoužívá)
- **VPS `62.83.88.139`** dělá TLS (HAProxy + Let's Encrypt) a routuje doménu
- **NPM** (`10.99.0.97`) má proxy hosty `inert-recyklace.cz` + `www` → `10.99.0.30:80`
  a `stats.inert-recyklace.cz` → `10.99.0.20:3000`
- **DNS** u WEDOS: `A inert-recyklace.cz → 62.83.88.139`, `www` CNAME na apex,
  `A stats.inert-recyklace.cz → 62.83.88.139` (dashboard Umami)

Platnost certifikátu se obnovuje automaticky (deploy hook
`/etc/letsencrypt/renewal-hooks/deploy/inert-recyklace.sh` na VPS).

### Nasazení

Z adresáře projektu (PowerShell):

```powershell
tar -czf site.tgz index.html ochrana-osobnich-udaju.html analytics.js 404.html `
  favicon.svg favicon-192.png apple-touch-icon.png og-image.png robots.txt sitemap.xml `
  c7a41f9e2b6d48c3a1f05e7b9d2c4a68.txt
scp site.tgz pve:/tmp/site.tgz
ssh pve "deploy-web inert-recyklace < /tmp/site.tgz"
```

Neposílat `deploy/`, `.git`, `test/` ani README - patří do repa, ne na web.

## Analytika (Umami)

Self-hosted Umami běží na **https://stats.inert-recyklace.cz** (a stejná instance
i na https://stats.oharek.cz) - CT100, Docker, dashboard jen za přihlášením.
Web je tam registrovaný jako `inert-recyklace.cz`, Website ID je v `analytics.js`.
`https://stats.inert-recyklace.cz/` přesměrovává (302) rovnou na staty tohoto
webu - po loginu není potřeba nic proklikávat. Redirect je v NPM
(`advanced_config` proxy hostu).

Jazyk dashboardu je uložený v prohlížeči (ne u účtu). `stats.inert-recyklace.cz`
proto přesměrovává na staty s `?locale=cs-CZ`, takže je **vždycky česky** -
prohlížeč si to pak pamatuje. Výchozí jazyk instance (`DEFAULT_LOCALE`) je
v Umami napevno `en-US`; jiné jazyky se řeší tímto parametrem.

- Bez cookies, data zůstávají na vlastním serveru → není potřeba cookie lišta.
- Dashboard je jen za přihlášením; veřejně je dostupný pouze trackovací skript
  a `POST /api/send`.
- Pozor: Umami **neposílá e-maily** - reset hesla řeší admin v *Settings → Users*.

### Co se měří automaticky

- zobrazení stránky a unikátní návštěvníci
- odkud přišli (referrer: Google, Mapy.com, Facebook…) a UTM parametry
- země, zařízení, prohlížeč, jazyk
- doba na stránce

### Vlastní eventy

| Event | Kdy se pošle | Data |
|---|---|---|
| `telefon` | klik na číslo | `misto` (hlavicka / info) |
| `email` | klik na e-mail | `misto` |
| `odkaz-ven` | klik na cizí web (Mapy, Google, oharek.cz) | `cil`, `text`, `misto` |
| `kotva` | klik na odkaz v rámci stránky | `cil`, `misto` |
| `sluzba-otevrena` | rozbalení akordeonu | `sluzba` |
| `mapa-zapnuta` | zapnutí mapy | - |
| `mapa-prepnuta` | přepnutí Mapy.cz / Google | `mapa` |
| `prepnuto-tema` | přepnutí světlý/tmavý režim | - |
| `nahoru` | tlačítko zpět nahoru | - |
| `scroll-25/50/75/100` | dočtení do hloubky | - |
| `zustal-15s/60s/180s` | návštěvník zůstal alespoň X sekund | - |
| `kampan-utm` | příchod z kampaně s UTM | `source`, `medium`, `campaign`, `content`, `term` |

### UTM odkazy

```text
https://inert-recyklace.cz/?utm_source=facebook&utm_medium=social&utm_campaign=recyklat
https://inert-recyklace.cz/?utm_source=google&utm_medium=cpc&utm_campaign=likvidace-suti
https://inert-recyklace.cz/?utm_source=letak&utm_medium=offline&utm_campaign=podzim-2026
```

### Doba uchování

Zásady slibují mazání dat po 12 měsících. Umami v3 retenci v UI nemá, proto na
CT100 běží `/opt/umami/retention.sh` z cronu (`/etc/cron.d/umami-retention`,
1. den v měsíci ve 4:17). Maže `website_event`, `event_data`, `session`,
`session_data`, `revenue` a `error_event` starší 12 měsíců.

## Úpravy

- **Obsah** - `index.html`, sekce `#sluzby`, `#info`, `#mapa`.
- **Barvy a téma** - `:root` proměnné v `<style>`.
- **Telefon** - `tel:+420776067343` na dvou místech (hlavička, Informace).
- **Otevírací doba** - sekce `#info`.
