# Forma e kontaktit (PHP + MySQL)

Formë e thjeshtë kontakti për Lola Downtown. Mesazhet ruhen në MySQL dhe, nëse e konfiguron, dërgohen edhe me email.

## Skedarët

| Skedari | Çka bën |
|---|---|
| `contact.php` | Faqja PHP me formën (mund të hapet edhe vetë) |
| `api.php` | Pika JSON ku dërgon forma e faqes kryesore (`/contact`, "Na shkruaj") |
| `lib.php` | Logjika e përbashkët: kontrolli i fushave, ruajtja, emaili |
| `style.css` | Pamja (ngjyrat e Lola-s) |
| `schema.sql` | Krijon databazën `lola_downtown` dhe tabelën `contact_messages` |
| `config.example.php` | Shembull konfigurimi. Kopjohet si `config.php` |
| `config.php` | Fjalëkalimet e vërteta. **Nuk ngarkohet në GitHub** (është në `.gitignore`) |

## Si ta nisësh në kompjuter (XAMPP)

1. Hap **XAMPP Control Panel** (`C:\xampp\xampp-control.exe`) dhe kliko **Start** te **Apache** dhe **MySQL**.
2. Herën e parë krijo databazën: hap http://localhost/phpmyadmin → **SQL** → ngjit përmbajtjen e `schema.sql` → **Go**.
3. Kopjo `config.example.php` si `config.php` (në XAMPP mund të lihet ashtu siç është: user `root`, pa fjalëkalim).
4. Dosja është e lidhur me Apache si `C:\xampp\htdocs\lola-contact`. Hape formën:
   - Shqip: http://localhost/lola-contact/contact.php
   - Anglisht: http://localhost/lola-contact/contact.php?lang=en
5. Mesazhet i sheh në phpMyAdmin → `lola_downtown` → `contact_messages`.

## Forma në faqen kryesore (/contact)

Faqja "Na gjej" (`/sq/contact`, `/en/contact`) ka seksionin **"Na shkruaj"**. Forma aty (`src/components/contact/ContactForm.tsx`) i dërgon mesazhet te `api.php` me JSON:

1. Te `.env.local` (lokalisht) ose në server vendos adresën e `api.php`:
   `NEXT_PUBLIC_CONTACT_ENDPOINT=http://localhost/lola-contact/api.php`
   Pas ndryshimit rinise `npm run dev` (ose bëj build përsëri).
2. Te `config.php`, në `allowed_origins`, shto adresën e faqes (p.sh. `http://localhost:3000`). `api.php` pranon vetëm kërkesa nga këto adresa.
3. Nëse `NEXT_PUBLIC_CONTACT_ENDPOINT` është bosh (si tani në Vercel), forma shfaqet, por thotë qartë se mesazhet ende s'mund të dërgohen.

`api.php` përgjigjet me: `200 {ok:true}`, `422` fusha të gabuara, `429` shumë mesazhe, `403` adresë e palejuar, `500` gabim serveri.

## Si funksionon (shkurt)

1. **GET**: faqja hapet dhe shfaq formën.
2. **POST**: kur klikon "Dërgo":
   - kontrollon **CSRF token** (që forma të vijë nga faqja jonë, jo nga një faqe tjetër);
   - kontrollon **honeypot**-in (fushë e fshehur që e plotësojnë vetëm robotët) dhe nëse forma u dërgua për më pak se 3 sekonda;
   - kontrollon fushat: emri 2–100, email i vlefshëm, telefoni opsional, mesazhi 10–2000 shkronja;
   - kufizon **5 mesazhe në orë për IP** (IP-ja ruhet vetëm si hash, jo e plotë);
   - e **ruan** mesazhin në MySQL me *prepared statement* (mbrojtje nga SQL injection);
   - nëse `notify_to` është plotësuar, **dërgon email** te Lola;
   - e çon vizitorin te `?sent=1` (Post/Redirect/Get), që rifreskimi i faqes të mos e dërgojë dy herë.
3. Çdo tekst që shfaqet kalon nëpër `htmlspecialchars` (mbrojtje nga XSS).

## Emaili

Funksioni `mail()` i PHP-së **nuk punon në XAMPP pa konfigurim** (Windows s'ka server emaili). Lokalisht mesazhet vetëm ruhen në databazë. Në serverin tuaj (Linux) zakonisht punon nëse serveri ka Postfix/sendmail. Plotëso `notify_to` dhe `notify_from` te `config.php`.

## Në serverin tuaj

- Ngarko dosjen `php-contact/` në server, krijo `config.php` me të dhënat e vërteta të MySQL-it dhe ekzekuto `schema.sql` një herë.
- Përdor një përdorues MySQL vetëm për këtë databazë, me fjalëkalim të fortë, jo `root`.
- Ndrysho `ip_salt` në një tekst të gjatë të rastësishëm.
- Nëse faqja kryesore (Next.js) është në të njëjtin server, Apache e dërgon `/php-contact/` te PHP dhe pjesën tjetër te Next.js.
- Vendos `NEXT_PUBLIC_CONTACT_ENDPOINT` në adresën e vërtetë të `api.php` dhe shto adresën e faqes te `allowed_origins`.

## Provat që u bënë (23.12.2026)

- Fushat e gabuara → shfaqen gabimet te secila fushë ✔
- Mesazh i saktë → ruhet në databazë dhe faqja kalon te "Faleminderit" ✔
- CSRF i gabuar → "Sesioni skadoi" ✔
- Robot (honeypot) → nuk ruhet asgjë ✔
- `<script>` në emër → shfaqet si tekst, nuk ekzekutohet ✔
- Shkronjat ë dhe ç ruhen saktë (utf8mb4) ✔
