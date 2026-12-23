# Forma e kontaktit (PHP + MySQL)

Formë e thjeshtë kontakti për Lola Downtown. Mesazhet ruhen në MySQL dhe, nëse e konfiguron, dërgohen edhe me email.

## Skedarët

| Skedari | Çka bën |
|---|---|
| `contact.php` | Forma dhe gjithë logjika: kontrolli i fushave, ruajtja, emaili |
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
- Nëse faqja kryesore (Next.js) është në të njëjtin server, Apache e dërgon `/contact.php` te PHP dhe pjesën tjetër te Next.js.

## Provat që u bënë (23.12.2026)

- Fushat e gabuara → shfaqen gabimet te secila fushë ✔
- Mesazh i saktë → ruhet në databazë dhe faqja kalon te "Faleminderit" ✔
- CSRF i gabuar → "Sesioni skadoi" ✔
- Robot (honeypot) → nuk ruhet asgjë ✔
- `<script>` në emër → shfaqet si tekst, nuk ekzekutohet ✔
- Shkronjat ë dhe ç ruhen saktë (utf8mb4) ✔
