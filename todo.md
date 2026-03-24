# J.Company Angebotsanfrage - TODO

## Design & Styling
- [x] Logo-Farben (Grün/Blau) als CSS-Variablen definieren
- [x] Professionelles, vertrauenswürdiges Design umsetzen
- [x] Responsive Layout für Mobile und Desktop
- [x] Fortschrittsanzeige für Multi-Step-Formular

## Multi-Step-Formular
- [x] Schritt 1: Dienstleistungsauswahl (Mehrfachauswahl)
  - Gebäudereinigung
  - Gartenpflege
  - Gartenbau und Gartengestaltung
  - Rollrasen verlegen
  - Entrümpelung und Haushaltsauflösung
- [x] Schritt 2: Dynamische Detailfragen je nach Auswahl
- [x] Schritt 3: Einsatzort und Zeitrahmen
- [x] Schritt 4: Kontaktdaten
- [x] Bestätigungsseite mit Dankesnachricht

## Dynamische Detailfragen
- [x] Gebäudereinigung: Objektart, Reinigungsart, Regelmäßigkeit, Größe
- [x] Gartenpflege/Gartenbau/Rollrasen: Objektart, Gartengröße, Leistungen, Regelmäßigkeit
- [x] Entrümpelung: Objektart, Größe/Räume, Zugänglichkeit, Zeitraum

## Einsatzort
- [x] PLZ-Eingabe
- [x] Ort-Eingabe
- [x] Gewünschter Ausführungszeitraum

## Kontaktdaten
- [x] Name (Pflichtfeld)
- [x] E-Mail-Adresse (Pflichtfeld)
- [x] Telefonnummer (optional)
- [x] Freitext-Feld für zusätzliche Hinweise

## Backend & E-Mail
- [x] tRPC-Procedure für Formular-Übermittlung
- [x] E-Mail-Versand an Inhaber
- [x] Strukturierte E-Mail mit allen Angaben
- [x] Betreff: "Neue Angebotsanfrage über die Webseite – J.Company"

## Validierung
- [x] Formular-Validierung für alle Pflichtfelder
- [x] E-Mail-Format-Validierung
- [x] Fehlerbehandlung und Fehlermeldungen

## Tests
- [x] Unit-Tests für tRPC-Procedures
- [x] Validierungs-Tests

## Hero-Bereich Verbesserungen
- [x] SEO-starke Überschrift am Anfang der Seite
- [x] Kurze allgemeine Einleitung zum Angebotsservice
- [x] Inhaberbild einfügen

## Weitere Verbesserungen
- [x] Telefonnummer im Header (klickbar)
- [x] Kundenbewertungen/Referenzen-Bereich
- [x] Datenschutz-Checkbox vor Absenden

## Inhaberinformationen
- [x] Inhabername auf Jens Jezusek aktualisieren

## Textanpassungen
- [x] Hero-Beschreibungstext aktualisieren: "Professionelle Dienstleistungen rund um Garten- und Gebäudeservice. Von der regelmäßigen Pflege bis zum zuverlässigen Werterhalt Ihrer Immobilie – persönlich, regional und professionell."

## Einsatzgebiet
- [x] Einsatzradius von 25 km auf 50 km aktualisieren

## Mobile Layout Bugs
- [x] Textüberlappung bei Reinigungsarten in mobiler Ansicht beheben

## Rechtliche Seiten
- [x] Impressum-Seite erstellen
- [x] Datenschutzerklärung erstellen
- [x] Footer mit Links zu Impressum und Datenschutz
- [x] Telefonnummer im Header aktualisieren
- [x] Leistungsgalerie mit Arbeitsbildern erstellen
- [x] Vorher/Nachher Referenzbereich hinzufügen

## Logo und Branding
- [x] Logo aktualisieren (neues Bild)
- [x] Logo größer darstellen im Header
- [x] Firmennamen "J.Company" prominenter im Vordergrund
- [x] Hellblauen Badge "Unverbindliches Angebot" besser sichtbar machen
## WhatsApp Integration
- [x] Schwimmender WhatsApp-Button hinzufügen
- [x] Direkte Weiterleitung zu WhatsApp mit Telefonnummer +49 15510 734263

## Hero-Bereich Redesign
- [x] Neues Bild im Hero-Bereich einsetzen (mit Logo und Jens)
- [x] Jens Jezusek Badge entfernen
- [x] J.Company Text entfernen (bereits im neuen Bild vorhanden)

## Datenhaltung Erweiterung
- [x] Neue Datenbank-Tabelle `requests` erstellen
- [x] Alle Formularfelder in Tabelle übernehmen
- [x] Feld `status` mit Standardwert "Neu" hinzufügen
- [x] Feld `interne_notiz` hinzufügen
- [x] Bestehende E-Mail-Benachrichtigung beibehalten

## Betreiber Dashboard
- [x] Neue Seite /dashboard erstellen
- [x] Einfacher Login für Betreiber
- [x] Übersicht aller Anfragen als Liste/Karten
- [x] Anzeige: Status, Name, Dienstleistung, Ort, Datum
- [x] Filter nach Status
- [x] Sortierung nach Datum (neueste zuerst)

## Anfrage Detail-Ansicht
- [x] Detailseite für einzelne Anfrage
- [x] Anzeige aller Formular-Antworten inkl. Fotos
- [x] Bearbeitbares Feld für interne Notizen
- [x] Status per Klick änderbar (Neu, In Bearbeitung, Angebot gesendet, Abgelehnt, Erledigt)

## E-Mail-Logik erweitern
- [x] Kurze Benachrichtigungs-E-Mail an Betreiber
- [x] Inhalt: Name, Dienstleistung, Link zur Anfrage
- [x] Keine langen Daten mehr in E-Mail

## Automatisches Follow-up
- [x] Timer bei Status "Angebot gesendet"
- [x] Nach 48h ohne Statuswechsel: Follow-up an Kunden
- [x] Bei Status "Erledigt": Bewertungsanfrage senden

## Template-Konfiguration
- [x] Zentrale Konfigurationsdatei erstellen
- [x] Firmenname, Logo, Primärfarbe konfigurierbar
- [x] Einsatzgebiet, Kontakt-E-Mail, WhatsApp-Link
- [x] Dienstleistungen und Fragen pro Dienstleistung
- [x] Alle Texte aus Konfiguration laden

## Weitere Verbesserungen
- [x] Admin-Benutzer (Owner) in Datenbank als Admin einrichten
- [x] Foto-Upload-Anzeige in Detail-Ansicht implementieren
- [x] Follow-up Cron-Job für automatische Erinnerungen einrichten (POST /api/cron/follow-up)

## Sicherheit - KRITISCH
- [x] Dashboard-Zugriff auf Admin-Rolle beschränken (nur Owner/Admin darf Dashboard sehen) - bereits implementiert
- [x] Nicht-Admin Benutzer sollten zur Startseite umgeleitet werden - bereits implementiert

## Bugs
- [x] Nach Login wird Benutzer nicht zum Dashboard weitergeleitet (bleibt auf Startseite) - BEHOBEN

## Benutzerverwaltungs-System
- [ ] Datenbankschema erweitern (Mitarbeiter-Rollen, Einladungs-Status)
- [ ] Backend-API für Mitarbeiter-Verwaltung
- [ ] Mitarbeiter einladen (per E-Mail)
- [ ] Rollen-System (Admin, Editor, Viewer)
- [ ] Mitarbeiter-Verwaltungs-Seite im Dashboard
- [ ] Zugriffskontrolle basierend auf Rollen

## Logout & Admin-Transfer
- [x] Logout-Button im Dashboard hinzufügen
- [x] Admin-Transfer-Link für Kundenübergabe erstellen

## Mitarbeiter-Einladungs-System
- [x] Backend-API für Mitarbeiter-Einladung erstellen
- [x] Mitarbeiter-Verwaltungs-Seite im Dashboard
- [x] E-Mail-Einladung mit Registrierungs-Link
- [x] Rollen-System (Admin, Editor, Viewer)

## Admin-Transfer-Link
- [x] Admin-Transfer-Link generieren
- [x] Transfer-Link akzeptieren (macht Benutzer zum Admin)
- [x] Alte Admin-Rolle entfernen nach Transfer

## Transfer-Link Verbesserung
- [x] Transfer-Link Ablauf: Link klicken → Login → Admin werden
- [x] Speichere Transfer-Token in Session nach Login
- [x] Automatische Admin-Übergabe nach Login

## E-Mail-Service Implementierung
- [x] E-Mail-Service für externe E-Mails einrichten
- [x] Einladungs-E-Mail an Mitarbeiter senden
- [x] Registrierungs-Link in E-Mail enthalten

## SMTP E-Mail Service
- [x] SMTP-E-Mail-Service implementieren (nodemailer)
- [x] Umgebungsvariablen für SMTP konfigurieren (Host, Port, User, Pass)
- [x] E-Mail-Service auf SMTP umstellen (nicht Manus API)
- [x] siteConfig.ts mit E-Mail-Adresse erweitern
- [x] SMTP_SETUP.md Dokumentation erstellen

## Vercel Deployment Vorbereitung
- [ ] GitHub Export vorbereiten
- [x] Deployment-Anleitung für Vercel erstellen (DEPLOYMENT.md)
- [x] Umgebungsvariablen-Template dokumentieren

## E-Mail + Passwort Login System
- [x] Passwort-Hashing mit bcrypt implementieren
- [x] Datenbankschema um Passwort-Feld erweitern (passwordHash Feld)
- [x] Login API-Endpunkt erstellen (passwordAuth.login)
- [x] Register API-Endpunkt erstellen (passwordAuth.register)
- [x] Login-Seite im Frontend erstellen (/login)
- [x] Register-Seite im Frontend erstellen (/register)
- [x] Session-Management mit JWT
- [x] ADMIN_EMAIL Umgebungsvariable für Admin-Identifikation

## GitHub Export
- [ ] Projekt zu GitHub exportieren
- [ ] Repository-Name festlegen
- [ ] Mit Vercel verbinden

## Rechnungserstellungs-Feature
- [x] Datenbank-Schema für Rechnungen erweitern
- [x] Backend-API für Rechnungserstellung (invoiceRouter)
- [x] Invoice-Editor im Dashboard (InvoiceEditor.tsx)
- [x] PDF-Export implementieren (generateInvoicePDF)
- [x] Word-Export implementieren (generateInvoiceWord)
- [x] Auto-Befüllung aus Kundendaten
- [x] Rechnungsnummer-Generator
- [x] Speicherung von Rechnungen in DB
- [x] Tests für Invoice-Feature (46 Tests bestanden)
- [ ] Invoice-Seite in Dashboard integrieren
- [ ] Design-Anpassung (Word-Template von Kunde)

## Dashboard Integration
- [x] Invoice-Seite im Dashboard erstellen (Invoices.tsx)
- [x] Rechnungs-Archiv mit Übersicht implementieren (InvoiceArchive.tsx)
- [x] Dashboard-Navigation aktualisieren

## Bugs & Änderungen
- [x] Dashboard zeigt keine Veränderungen - Dashboard in DashboardLayout integriert
- [x] "Angebotsanfrage" in "Garten- und Gebäudeservice" geändert


## Bugs zu beheben
- [x] "Neue Rechnung erstellen"-Button funktioniert nicht - Modal/Editor öffnet sich jetzt
- [x] Mobile Lesbarkeit: Namen in der Anfragen-Liste sind abgeschnitten - verbessert mit break-words und responsiven Padding


## Nächste Phase - Rechnungs-Verbesserungen
- [x] Modernes Rechnungs-Design mit J-Company Logo (invoiceExportModern.ts)
- [x] Firmeninhaber-Daten auf Rechnung (Name, Adresse, Logo)
- [x] Auto-Befüllung der Positionen aus Anfrage-Services
- [ ] PDF-Download funktionsfähig (in Arbeit)
- [ ] Word-Download funktionsfähig (in Arbeit)
- [ ] E-Mail-Versand für Rechnungen
- [ ] Vercel-Deployment vorbereiten
- [x] Konfigurierbare Firmen-Einstellungen (invoiceConfig.ts für zukünftige Kunden)


## E-Mail-Versand für Rechnungen
- [ ] E-Mail-Template für Rechnungsversand erstellen
- [ ] tRPC Procedure für E-Mail-Versand implementieren
- [ ] Status-Update auf "Versendet" nach E-Mail-Versand
- [ ] Fehlerbehandlung für E-Mail-Versand

## Zahlungs-Tracking
- [ ] Rechnungs-Status-Übergänge (Entwurf → Versendet → Bezahlt)
- [ ] Status-Update-Buttons im Dashboard
- [ ] Zahlungs-Erinnerungen nach 7 Tagen
- [ ] Zahlungs-Bestätigungsemail

## Vercel-Deployment
- [ ] Vercel-Umgebungsvariablen dokumentieren
- [ ] Deployment-Checklist erstellen
- [ ] GitHub-Repository aktualisieren


## Bugs
- [x] PDF-Download funktioniert auf Smartphone nicht - Behoben mit Blob statt Data URL


## Manuelle Kundenerfassung
- [ ] Backend-API für manuelle Anfrage-Erstellung (createQuoteRequest Procedure)
- [ ] Frontend-Modal für Kundenerfassung
- [ ] "Neue Anfrage"-Button im Dashboard
- [ ] Validierung der Eingabefelder
- [ ] Services-Auswahl im Modal


## Rechnungs-Versand UI
- [x] Status-Buttons im InvoiceArchive (Versenden, Bezahlt, Erinnerung)
- [x] Versend-Bestätigung mit Toast-Meldung
- [x] Status-Update nach Versand


## Bugs
- [x] PDF-Generierung fehlgeschlagen - Behoben mit direktem Fetch statt Query

- [x] Dialog-Scrolling auf Mobile Geräten behoben (max-h-[90vh] overflow-y-auto)
- [x] PDF-Download erzwingt jetzt direkten Download statt Browser-Anzeige (GET Endpoint mit Content-Disposition)
- [x] PDFDocument Import hinzugefügt - echte PDF-Generierung mit PDFKit statt HTML


## PDF Improvements - Phase 2
- [x] Firmenlogo in PDF-Rechnung einfügen (oben links)
- [x] Bankdaten und Zahlungsbedingungen im Footer hinzufügen
- [x] Email-Versand Button für PDF-Rechnung implementieren


## Bugs & Features - Phase 3
- [x] BUG: Speichern-Button funktioniert nicht mehr nach Code-Bereinigung
- [ ] Rechnungen löschen Funktion implementieren
- [x] Download-Fix für bestehende Rechnungen (direkter Download statt Browser öffnen)
- [x] iOS/Safari PDF-Download: Speicher-Hinweis Dialog für iPhone/iPad Nutzer
- [x] Logo-Pfad robuster gemacht (mehrere Pfade werden geprüft)
- [x] Icon-Farben im Angebotsformular: Garten-Services grün, Gebäude-Services blau
- [x] BUG: Rechnungs-Formatierung - Gesamtbetrag Spalte leer, fehlende €-Symbole, Zeilenumbruch


## Vercel Migration

- [ ] Aktuelle Version zu GitHub pushen
- [ ] Backend zu Vercel Serverless Functions umbauen (Express → API Routes)
- [ ] JWT Auth mit httpOnly Cookies implementieren
- [ ] CRUD Endpunkte für Leads: POST/GET/PATCH/DELETE /api/leads
- [ ] Admin Login Endpunkte: POST/GET /api/auth/login/logout/me
- [ ] PlanetScale MySQL Datenbank konfigurieren
- [ ] Vercel Konfiguration und Environment Variables
- [ ] Deployment testen

## Dashboard Authentication
- [x] Re-enable dashboard authentication protection (redirect to /login if not logged in)

## Login Bug
- [x] Fix password authentication - returns wrong user (always returns first admin instead of matching email)

## Email Sending Bug
- [x] Fix invoice email sending - "E-Mail konnte nicht versendet werden" error when sending invoices to customers
- [x] Debug and fix email sending with automated testing (no user testing required)
- [x] Implement notification fallback when direct email fails

## Image Update
- [x] Revert hero banner to original image
- [x] Replace garden service section image with new garden worker photo

## Cookie Banner
- [x] Add DSGVO-compliant cookie consent banner to the website
