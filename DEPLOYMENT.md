# J.Company Angebotsanfrage - Deployment-Anleitung

Diese Anleitung beschreibt, wie Sie die Angebotsanfrage-App auf Ihrer eigenen Domain mit Vercel deployen können.

## Inhaltsverzeichnis

1. [Voraussetzungen](#voraussetzungen)
2. [Umgebungsvariablen](#umgebungsvariablen)
3. [Datenbank einrichten](#datenbank-einrichten)
4. [SMTP E-Mail konfigurieren](#smtp-e-mail-konfigurieren)
5. [Vercel Deployment](#vercel-deployment)
6. [Admin-Konto erstellen](#admin-konto-erstellen)
7. [Fehlerbehebung](#fehlerbehebung)

---

## Voraussetzungen

Bevor Sie beginnen, benötigen Sie:

| Komponente | Beschreibung |
|------------|--------------|
| **Vercel-Konto** | Kostenlos unter [vercel.com](https://vercel.com) |
| **MySQL-Datenbank** | z.B. PlanetScale, TiDB Cloud, oder eigener Server |
| **SMTP-Zugang** | E-Mail-Server für Benachrichtigungen |
| **Domain** (optional) | Eigene Domain für professionellen Auftritt |

---

## Umgebungsvariablen

Die folgenden Umgebungsvariablen müssen in Vercel konfiguriert werden:

### Pflicht-Variablen

| Variable | Beschreibung | Beispiel |
|----------|--------------|----------|
| `DATABASE_URL` | MySQL-Verbindungs-URL | `mysql://user:pass@host:3306/db` |
| `JWT_SECRET` | Geheimer Schlüssel für Token (min. 32 Zeichen) | `abc123...` |
| `ADMIN_EMAIL` | E-Mail des Administrators | `admin@ihre-domain.de` |

### SMTP-Variablen

| Variable | Beschreibung | Beispiel |
|----------|--------------|----------|
| `SMTP_HOST` | SMTP-Server Hostname | `smtp.ionos.de` |
| `SMTP_PORT` | SMTP-Port (587 für TLS, 465 für SSL) | `587` |
| `SMTP_USER` | SMTP-Benutzername | `info@ihre-domain.de` |
| `SMTP_PASSWORD` | SMTP-Passwort | `geheim123` |
| `SMTP_FROM_EMAIL` | Absender-E-Mail | `info@ihre-domain.de` |

### Gängige SMTP-Anbieter

| Anbieter | Host | Port | Hinweise |
|----------|------|------|----------|
| **IONOS** | `smtp.ionos.de` | 587 | TLS |
| **Strato** | `smtp.strato.de` | 465 | SSL |
| **Gmail** | `smtp.gmail.com` | 587 | App-Passwort erforderlich |
| **Outlook** | `smtp-mail.outlook.com` | 587 | TLS |

---

## Datenbank einrichten

### Option 1: PlanetScale (empfohlen)

1. Erstellen Sie ein kostenloses Konto auf [planetscale.com](https://planetscale.com)
2. Erstellen Sie eine neue Datenbank
3. Kopieren Sie die Verbindungs-URL
4. Fügen Sie `?ssl={"rejectUnauthorized":true}` an die URL an

### Option 2: TiDB Cloud

1. Erstellen Sie ein Konto auf [tidbcloud.com](https://tidbcloud.com)
2. Erstellen Sie einen Serverless Cluster
3. Kopieren Sie die MySQL-Verbindungs-URL

### Datenbank-Schema

Nach dem ersten Deployment führen Sie aus:

```bash
pnpm db:push
```

---

## SMTP E-Mail konfigurieren

### IONOS Beispiel

1. Loggen Sie sich in Ihr IONOS-Konto ein
2. Gehen Sie zu "E-Mail" → "E-Mail-Adressen"
3. Notieren Sie die SMTP-Einstellungen:
   - Host: `smtp.ionos.de`
   - Port: `587`
   - Benutzer: Ihre E-Mail-Adresse
   - Passwort: Ihr E-Mail-Passwort

### Gmail Beispiel

1. Aktivieren Sie 2-Faktor-Authentifizierung
2. Erstellen Sie ein App-Passwort unter [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Verwenden Sie das App-Passwort als `SMTP_PASSWORD`

---

## Vercel Deployment

### Schritt 1: Repository erstellen

1. Exportieren Sie das Projekt zu GitHub (über die Manus-Oberfläche)
2. Oder laden Sie die Dateien manuell in ein neues Repository hoch

### Schritt 2: Vercel-Projekt erstellen

1. Gehen Sie zu [vercel.com/new](https://vercel.com/new)
2. Importieren Sie Ihr GitHub-Repository
3. Konfigurieren Sie die Umgebungsvariablen (siehe oben)
4. Klicken Sie auf "Deploy"

### Schritt 3: Domain konfigurieren

1. Gehen Sie zu Ihrem Vercel-Projekt → "Settings" → "Domains"
2. Fügen Sie Ihre Domain hinzu
3. Konfigurieren Sie die DNS-Einträge bei Ihrem Domain-Anbieter

---

## Admin-Konto erstellen

Nach dem Deployment:

1. Öffnen Sie Ihre Website
2. Klicken Sie auf "Anmelden" → "Registrieren"
3. Registrieren Sie sich mit der E-Mail-Adresse, die Sie als `ADMIN_EMAIL` konfiguriert haben
4. Sie werden automatisch als Administrator registriert

**Wichtig:** Nur die E-Mail-Adresse in `ADMIN_EMAIL` kann sich als Admin registrieren. Alle anderen Benutzer benötigen eine Einladung.

---

## Fehlerbehebung

### E-Mails werden nicht gesendet

1. Prüfen Sie die SMTP-Einstellungen in Vercel
2. Testen Sie die Verbindung mit einem E-Mail-Client
3. Prüfen Sie die Vercel-Logs auf Fehlermeldungen

### Login funktioniert nicht

1. Stellen Sie sicher, dass `JWT_SECRET` gesetzt ist
2. Prüfen Sie, ob die Datenbank erreichbar ist
3. Löschen Sie Cookies und versuchen Sie es erneut

### Datenbank-Fehler

1. Prüfen Sie die `DATABASE_URL`
2. Stellen Sie sicher, dass SSL aktiviert ist
3. Führen Sie `pnpm db:push` aus, um das Schema zu aktualisieren

---

## Support

Bei Fragen oder Problemen kontaktieren Sie:

- **E-Mail:** info@j-company.de
- **Telefon:** +49 15510 734263

---

*Letzte Aktualisierung: Januar 2026*
