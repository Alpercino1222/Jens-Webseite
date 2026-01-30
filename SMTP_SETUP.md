# SMTP E-Mail Konfiguration

Diese Anwendung nutzt SMTP für den E-Mail-Versand. Damit E-Mails versendet werden können, müssen die folgenden Umgebungsvariablen gesetzt werden.

## Umgebungsvariablen

```bash
# SMTP Server Einstellungen
SMTP_HOST=mail.example.com          # SMTP Server Hostname
SMTP_PORT=587                        # SMTP Port (587 für TLS, 465 für SSL)
SMTP_USER=info@example.com          # SMTP Benutzername
SMTP_PASSWORD=your-password         # SMTP Passwort
SMTP_FROM_EMAIL=info@example.com    # Absender E-Mail-Adresse
```

## Häufige SMTP-Provider

### Gmail
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password  # (nicht dein Gmail-Passwort, sondern App-Passwort)
```

### Outlook / Microsoft 365
```
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_USER=your-email@outlook.com
SMTP_PASSWORD=your-password
```

### Ionos
```
SMTP_HOST=smtp.ionos.de
SMTP_PORT=587
SMTP_USER=your-email@domain.de
SMTP_PASSWORD=your-password
```

### 1&1
```
SMTP_HOST=smtp.1und1.de
SMTP_PORT=587
SMTP_USER=your-email@domain.de
SMTP_PASSWORD=your-password
```

### Strato
```
SMTP_HOST=mail.strato.de
SMTP_PORT=587
SMTP_USER=your-email@domain.de
SMTP_PASSWORD=your-password
```

## Vercel Deployment

Wenn du die App auf Vercel deployest, setze die Umgebungsvariablen in den Vercel Project Settings:

1. Gehe zu deinem Vercel Project
2. Settings → Environment Variables
3. Füge die SMTP-Variablen hinzu
4. Redeploy die App

## Testen

Um zu testen, ob die SMTP-Konfiguration funktioniert:

1. Lade einen Mitarbeiter ein (im Dashboard unter Team Management)
2. Überprüfe, ob die E-Mail ankommt
3. Falls nicht, überprüfe die Server-Logs auf Fehler

## Fehlerbehebung

### "Missing SMTP configuration"
- Überprüfe, ob alle SMTP-Variablen gesetzt sind
- Stelle sicher, dass die Variablen korrekt geschrieben sind (Groß-/Kleinschreibung beachten)

### "Authentication failed"
- Überprüfe Benutzername und Passwort
- Bei Gmail: Nutze ein App-Passwort, nicht dein normales Gmail-Passwort
- Überprüfe, ob der SMTP-Server 2FA erfordert

### "Connection refused"
- Überprüfe den SMTP-Server Hostname
- Überprüfe den Port (587 für TLS, 465 für SSL)
- Firewall-Einstellungen überprüfen

## Sicherheit

- **Speichere SMTP-Passwörter NICHT im Code!**
- Nutze immer Umgebungsvariablen
- Für Vercel: Nutze die Environment Variables im Dashboard
- Für lokale Entwicklung: Nutze eine `.env.local` Datei (nicht committen!)
