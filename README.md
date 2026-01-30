# J.Company Angebotsanfrage

Eine professionelle Web-Applikation für geführte Angebotsanfragen im Bereich Garten- und Gebäudeservice.

## Funktionen

- **Multi-Step-Formular**: Geführte Angebotsanfrage mit dynamischen Fragen je nach Dienstleistung
- **Admin-Dashboard**: Übersicht aller Anfragen mit Status-Verwaltung und internen Notizen
- **Team-Management**: Mitarbeiter einladen mit verschiedenen Rollen (Admin, Editor, Viewer)
- **E-Mail-Benachrichtigungen**: Automatische Benachrichtigungen bei neuen Anfragen
- **Follow-up-System**: Automatische Erinnerungen nach 48 Stunden
- **Responsive Design**: Optimiert für Desktop und Mobile

## Dienstleistungen

- Gebäudereinigung
- Gartenpflege
- Gartenbau und Gartengestaltung
- Rollrasen verlegen
- Entrümpelung und Haushaltsauflösung

## Technologie-Stack

- **Frontend**: React 19, Tailwind CSS 4, shadcn/ui
- **Backend**: Express, tRPC
- **Datenbank**: MySQL/TiDB mit Drizzle ORM
- **Authentifizierung**: E-Mail/Passwort mit JWT
- **E-Mail**: SMTP (nodemailer)

## Installation

```bash
# Dependencies installieren
pnpm install

# Entwicklungsserver starten
pnpm dev

# Datenbank-Schema pushen
pnpm db:push

# Tests ausführen
pnpm test
```

## Umgebungsvariablen

Erstellen Sie eine `.env` Datei mit folgenden Variablen:

```env
# Datenbank
DATABASE_URL=mysql://user:password@host:3306/database

# Authentifizierung
JWT_SECRET=ihr-geheimer-schluessel-mindestens-32-zeichen
ADMIN_EMAIL=admin@ihre-domain.de

# SMTP E-Mail
SMTP_HOST=smtp.ihre-domain.de
SMTP_PORT=587
SMTP_USER=info@ihre-domain.de
SMTP_PASSWORD=ihr-smtp-passwort
SMTP_FROM_EMAIL=info@ihre-domain.de
```

## Deployment auf Vercel

1. Repository mit Vercel verbinden
2. Umgebungsvariablen in Vercel konfigurieren
3. Deployment starten

Detaillierte Anleitung: siehe [DEPLOYMENT.md](./DEPLOYMENT.md)

## Admin-Zugang

Der erste Benutzer, der sich mit der in `ADMIN_EMAIL` konfigurierten E-Mail-Adresse registriert, wird automatisch zum Administrator. Alle anderen Benutzer benötigen eine Einladung.

## Lizenz

Proprietär - Alle Rechte vorbehalten

## Kontakt

J.Company Garten und Gebäudeservice  
Jens Jezusek  
Telefon: +49 15510 734263
