'use strict';
const $=s=>document.querySelector(s);
const D=(tag,attrs={},...children)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==='class')e.className=v;else if(k==='on')for(const [event,fn] of Object.entries(v))e.addEventListener(event,fn);else if(k==='checked'||k==='disabled')e[k]=!!v;else if(k==='value')e.value=v??'';else if(v!=null)e.setAttribute(k,String(v));}for(const c of children.flat(Infinity))if(c!=null)e.append(c instanceof Node?c:document.createTextNode(String(c)));return e;};
const glossary={
  "dashboard": [
    "Dashboard",
    "Dashboard",
    "Dashboard",
    "Tableau de bord"
  ],
  "flows": [
    "Flows",
    "Flows",
    "Flows",
    "Flows"
  ],
  "trash": [
    "Prullenbak",
    "Trash",
    "Papierkorb",
    "Corbeille"
  ],
  "health": [
    "Gezondheidscontrole",
    "Health check",
    "Funktionsprüfung",
    "Vérification de l’état"
  ],
  "backups": [
    "Back-ups",
    "Backups",
    "Sicherungen",
    "Sauvegardes"
  ],
  "log": [
    "Activiteiten",
    "Activity",
    "Aktivitäten",
    "Activité"
  ],
  "settings": [
    "Instellingen",
    "Settings",
    "Einstellungen",
    "Paramètres"
  ],
  "refresh": [
    "Vernieuwen",
    "Refresh",
    "Aktualisieren",
    "Actualiser"
  ],
  "sync": [
    "Synchroniseren",
    "Synchronize",
    "Synchronisieren",
    "Synchroniser"
  ],
  "overview": [
    "Overzicht",
    "Overview",
    "Übersicht",
    "Vue d’ensemble"
  ],
  "active": [
    "Actieve flows",
    "Live flows",
    "Aktive Flows",
    "Flows actifs"
  ],
  "versions": [
    "Versies",
    "Versions",
    "Versionen",
    "Versions"
  ],
  "storage": [
    "Historie-opslag",
    "History storage",
    "Verlaufsspeicher",
    "Stockage de l’historique"
  ],
  "deleted": [
    "Verwijderd",
    "Deleted",
    "Gelöscht",
    "Supprimés"
  ],
  "backupStorage": [
    "Lokale back-ups",
    "Local backups",
    "Lokale Sicherungen",
    "Sauvegardes locales"
  ],
  "lastSync": [
    "Laatste synchronisatie",
    "Last synchronization",
    "Letzte Synchronisierung",
    "Dernière synchronisation"
  ],
  "lastBackup": [
    "Laatste back-up",
    "Last backup",
    "Letzte Sicherung",
    "Dernière sauvegarde"
  ],
  "never": [
    "Nog niet",
    "Not yet",
    "Noch nicht",
    "Pas encore"
  ],
  "search": [
    "Zoek op naam of ID…",
    "Search name or ID…",
    "Name oder ID suchen…",
    "Rechercher un nom ou un ID…"
  ],
  "all": [
    "Alle typen",
    "All types",
    "Alle Typen",
    "Tous les types"
  ],
  "standard": [
    "Standaard",
    "Standard",
    "Standard",
    "Standard"
  ],
  "advanced": [
    "Advanced",
    "Advanced",
    "Advanced",
    "Advanced"
  ],
  "name": [
    "Naam",
    "Name",
    "Name",
    "Nom"
  ],
  "type": [
    "Type",
    "Type",
    "Typ",
    "Type"
  ],
  "state": [
    "Status",
    "Status",
    "Status",
    "État"
  ],
  "size": [
    "Opslag",
    "Storage",
    "Speicher",
    "Stockage"
  ],
  "open": [
    "Openen",
    "Open",
    "Öffnen",
    "Ouvrir"
  ],
  "empty": [
    "Geen flows gevonden",
    "No flows found",
    "Keine Flows gefunden",
    "Aucun Flow trouvé"
  ],
  "enabled": [
    "Ingeschakeld",
    "Enabled",
    "Aktiviert",
    "Activé"
  ],
  "disabled": [
    "Uitgeschakeld",
    "Disabled",
    "Deaktiviert",
    "Désactivé"
  ],
  "folder": [
    "Map",
    "Folder",
    "Ordner",
    "Dossier"
  ],
  "back": [
    "Terug",
    "Back",
    "Zurück",
    "Retour"
  ],
  "selectAll": [
    "Alles selecteren",
    "Select all",
    "Alle auswählen",
    "Tout sélectionner"
  ],
  "export": [
    "Exporteren",
    "Export",
    "Exportieren",
    "Exporter"
  ],
  "download": [
    "Downloaden",
    "Download",
    "Herunterladen",
    "Télécharger"
  ],
  "exportSelected": [
    "Selectie exporteren",
    "Export selection",
    "Auswahl exportieren",
    "Exporter la sélection"
  ],
  "import": [
    "Importeren",
    "Import",
    "Importieren",
    "Importer"
  ],
  "restore": [
    "Herstellen",
    "Restore",
    "Wiederherstellen",
    "Restaurer"
  ],
  "duplicate": [
    "Dupliceren",
    "Duplicate",
    "Duplizieren",
    "Dupliquer"
  ],
  "bulk": [
    "Selectie herstellen",
    "Restore selection",
    "Auswahl wiederherstellen",
    "Restaurer la sélection"
  ],
  "latest": [
    "Laatste versie",
    "Latest version",
    "Neueste Version",
    "Dernière version"
  ],
  "favorite": [
    "Favoriet",
    "Favorite",
    "Favorit",
    "Favori"
  ],
  "date": [
    "Datum",
    "Date",
    "Datum",
    "Date"
  ],
  "source": [
    "Bron",
    "Source",
    "Quelle",
    "Source"
  ],
  "show": [
    "Inzien",
    "View",
    "Anzeigen",
    "Afficher"
  ],
  "compare": [
    "Vergelijken",
    "Compare",
    "Vergleichen",
    "Comparer"
  ],
  "before": [
    "Vóór",
    "Before",
    "Vorher",
    "Avant"
  ],
  "after": [
    "Na",
    "After",
    "Nachher",
    "Après"
  ],
  "changes": [
    "Wijzigingen",
    "Changes",
    "Änderungen",
    "Modifications"
  ],
  "unchanged": [
    "Ongewijzigd",
    "Unchanged",
    "Unverändert",
    "Inchangé"
  ],
  "added": [
    "Toegevoegd",
    "Added",
    "Hinzugefügt",
    "Ajouté"
  ],
  "removed": [
    "Verwijderd",
    "Removed",
    "Entfernt",
    "Supprimé"
  ],
  "changed": [
    "Gewijzigd",
    "Changed",
    "Geändert",
    "Modifié"
  ],
  "purge": [
    "Permanent wissen",
    "Permanently remove",
    "Endgültig löschen",
    "Supprimer définitivement"
  ],
  "confirmPurge": [
    "Historie definitief verwijderen?",
    "Permanently remove this history?",
    "Diesen Verlauf endgültig löschen?",
    "Supprimer définitivement cet historique ?"
  ],
  "cancel": [
    "Annuleren",
    "Cancel",
    "Abbrechen",
    "Annuler"
  ],
  "confirm": [
    "Bevestigen",
    "Confirm",
    "Bestätigen",
    "Confirmer"
  ],
  "close": [
    "Sluiten",
    "Close",
    "Schließen",
    "Fermer"
  ],
  "new": [
    "Als nieuwe flow (uitgeschakeld)",
    "As new Flow (disabled)",
    "Als neuen Flow erstellen (deaktiviert)",
    "Créer un nouveau Flow (désactivé)"
  ],
  "overwrite": [
    "Bestaande flow overschrijven (uitgeschakeld)",
    "Overwrite existing Flow (disabled)",
    "Vorhandenen Flow überschreiben (deaktiviert)",
    "Écraser un Flow existant (désactivé)"
  ],
  "history": [
    "Alle versies aan historie toevoegen",
    "Merge all revisions into history",
    "Alle Versionen zum Verlauf hinzufügen",
    "Fusionner toutes les versions dans l’historique"
  ],
  "mode": [
    "Herstelmodus",
    "Restore mode",
    "Wiederherstellungsmodus",
    "Mode de restauration"
  ],
  "target": [
    "Doelflow",
    "Target Flow",
    "Ziel-Flow",
    "Flow cible"
  ],
  "optionalName": [
    "Nieuwe naam (optioneel)",
    "New name (optional)",
    "Neuer Name (optional)",
    "Nouveau nom (facultatif)"
  ],
  "allowMissing": [
    "Ontbrekende koppelingen expliciet toestaan",
    "Explicitly allow missing dependencies",
    "Fehlende Abhängigkeiten ausdrücklich zulassen",
    "Autoriser explicitement les dépendances manquantes"
  ],
  "mapping": [
    "ID-mapping (optionele JSON, oud → nieuw)",
    "ID mapping (optional JSON, old → new)",
    "ID-Zuordnung (optionales JSON, alt → neu)",
    "Correspondance des ID (JSON facultatif, ancien → nouveau)"
  ],
  "safety": [
    "Herstel zet de flow uit. Bij overschrijven wordt eerst een beschermde veiligheidsversie opgeslagen. Controleer koppelingen voordat je de flow inschakelt.",
    "Restore disables the Flow. An overwrite first saves a protected safety revision. Check references before enabling it.",
    "Die Wiederherstellung deaktiviert den Flow. Beim Überschreiben wird zuerst eine geschützte Sicherheitsversion gespeichert. Prüfen Sie die Verknüpfungen vor dem Aktivieren.",
    "La restauration désactive le Flow. Avant un écrasement, une version de sécurité protégée est enregistrée. Vérifiez les références avant d’activer le Flow."
  ],
  "inspect": [
    "Koppelingen controleren",
    "Check dependencies",
    "Abhängigkeiten prüfen",
    "Vérifier les dépendances"
  ],
  "missing": [
    "Ontbrekend",
    "Missing",
    "Fehlt",
    "Manquant"
  ],
  "unknown": [
    "Onbekend",
    "Unknown",
    "Unbekannt",
    "Inconnu"
  ],
  "ok": [
    "OK",
    "OK",
    "OK",
    "OK"
  ],
  "dependency": [
    "Afhankelijkheden",
    "Dependencies",
    "Abhängigkeiten",
    "Dépendances"
  ],
  "check": [
    "Controle uitvoeren",
    "Run check",
    "Prüfung starten",
    "Lancer la vérification"
  ],
  "broken": [
    "Defect",
    "Broken",
    "Fehlerhaft",
    "Défectueux"
  ],
  "possible": [
    "Mogelijk probleem",
    "Potential issue",
    "Mögliches Problem",
    "Problème potentiel"
  ],
  "healthy": [
    "Geen gevonden problemen",
    "No detected issues",
    "Keine Probleme erkannt",
    "Aucun problème détecté"
  ],
  "healthNote": [
    "Controle gebruikt Homey isBroken() en herkenbare verwijzingen. Niet elke appspecifieke kaartstructuur kan worden herkend. Onbekend is geen garantie.",
    "Checks use Homey isBroken() and recognized references. Not every app-specific card structure is detectable. Unknown is not a guarantee.",
    "Die Prüfung nutzt Homey isBroken() und erkannte Referenzen. Nicht alle app-spezifischen Kartenstrukturen sind erkennbar. Unbekannt bedeutet keine Garantie.",
    "La vérification utilise isBroken() de Homey et les références reconnues. Toutes les structures de cartes propres aux applications ne sont pas détectables. Un état inconnu n’offre aucune garantie."
  ],
  "manualBackup": [
    "Nu back-up maken",
    "Create backup now",
    "Jetzt sichern",
    "Créer une sauvegarde maintenant"
  ],
  "exportZip": [
    "Alle historie (ZIP)",
    "All history (ZIP)",
    "Gesamter Verlauf (ZIP)",
    "Historique complet (ZIP)"
  ],
  "exportJson": [
    "Alle historie (JSON)",
    "All history (JSON)",
    "Gesamter Verlauf (JSON)",
    "Historique complet (JSON)"
  ],
  "importFile": [
    "JSON of ZIP selecteren",
    "Select JSON or ZIP",
    "JSON oder ZIP auswählen",
    "Sélectionner un fichier JSON ou ZIP"
  ],
  "preview": [
    "Voorbeeld en controle",
    "Preview and validation",
    "Vorschau und Prüfung",
    "Aperçu et validation"
  ],
  "importNote": [
    "Exporteerbestanden kunnen gevoelige flowargumenten bevatten. Bewaar ze veilig. Ondersteunt originele Flow Version History JSON en Flow Manager JSON/ZIP.",
    "Exports may contain sensitive Flow arguments. Store them securely. Supports original Flow Version History JSON and Flow Manager JSON/ZIP.",
    "Exporte können sensible Flow-Argumente enthalten. Bewahren Sie sie sicher auf. Unterstützt JSON aus Flow Version History sowie JSON/ZIP aus Flow Manager.",
    "Les exports peuvent contenir des arguments sensibles. Conservez-les en lieu sûr. Les formats JSON de Flow Version History et JSON/ZIP de Flow Manager sont pris en charge."
  ],
  "destination": [
    "Bestemming",
    "Destination",
    "Ziel",
    "Destination"
  ],
  "location": [
    "Locatie",
    "Location",
    "Speicherort",
    "Emplacement"
  ],
  "local": [
    "Homey",
    "Homey",
    "Homey",
    "Homey"
  ],
  "nas": [
    "Synology NAS (WebDAV)",
    "Synology NAS (WebDAV)",
    "Synology NAS (WebDAV)",
    "NAS Synology (WebDAV)"
  ],
  "webdav": [
    "Externe WebDAV",
    "External WebDAV",
    "Externer WebDAV",
    "WebDAV externe"
  ],
  "noBackups": [
    "Nog geen back-ups",
    "No backups yet",
    "Noch keine Sicherungen",
    "Aucune sauvegarde"
  ],
  "result": [
    "Resultaat",
    "Result",
    "Ergebnis",
    "Résultat"
  ],
  "save": [
    "Opslaan",
    "Save",
    "Speichern",
    "Enregistrer"
  ],
  "webEnabled": [
    "Webserver inschakelen",
    "Enable web server",
    "Webserver aktivieren",
    "Activer le serveur web"
  ],
  "port": [
    "Webserverpoort",
    "Web server port",
    "Webserver-Port",
    "Port du serveur web"
  ],
  "auth": [
    "Toegangsbeveiliging",
    "Access security",
    "Zugriffsschutz",
    "Sécurité d’accès"
  ],
  "password": [
    "Wachtwoord (minimaal 12 tekens)",
    "Password (at least 12 characters)",
    "Passwort (mindestens 12 Zeichen)",
    "Mot de passe (12 caractères minimum)"
  ],
  "username": [
    "Gebruikersnaam",
    "Username",
    "Benutzername",
    "Nom d’utilisateur"
  ],
  "passwordMode": [
    "Gebruikersnaam en wachtwoord",
    "Username and password",
    "Benutzername und Passwort",
    "Nom d’utilisateur et mot de passe"
  ],
  "lanMode": [
    "Vertrouwd LAN zonder login",
    "Trusted LAN without login",
    "Vertrauenswürdiges LAN ohne Anmeldung",
    "Réseau local de confiance sans connexion"
  ],
  "webWarning": [
    "Gebruik uitsluitend je lokale IP-adres op een vertrouwd netwerk. Geen portforwarding. HTTP versleutelt de verbinding niet; gebruik indien nodig een lokale HTTPS reverse proxy.",
    "Use only a local IP address on a trusted network. No port forwarding. HTTP is not encrypted; use a local HTTPS reverse proxy if needed.",
    "Nur eine lokale IP-Adresse in einem vertrauenswürdigen Netzwerk verwenden. Keine Portweiterleitung. HTTP ist unverschlüsselt; bei Bedarf einen lokalen HTTPS-Reverse-Proxy nutzen.",
    "Utilisez uniquement une adresse IP locale sur un réseau de confiance. Pas de redirection de port. HTTP n’est pas chiffré ; utilisez si nécessaire un proxy inverse HTTPS local."
  ],
  "versionSettings": [
    "Versiebeheer",
    "Version retention",
    "Versionsaufbewahrung",
    "Conservation des versions"
  ],
  "maxVersions": [
    "Maximum versies per flow (0 = onbeperkt)",
    "Maximum versions per Flow (0 = unlimited)",
    "Maximale Versionen pro Flow (0 = unbegrenzt)",
    "Nombre maximal de versions par Flow (0 = illimité)"
  ],
  "maxMiB": [
    "Maximum historie-opslag (MiB, 0 = onbeperkt)",
    "Maximum history storage (MiB, 0 = unlimited)",
    "Maximaler Verlaufsspeicher (MiB, 0 = unbegrenzt)",
    "Stockage maximal de l’historique (Mio, 0 = illimité)"
  ],
  "trashDays": [
    "Prullenbak bewaren (dagen, 0 = onbeperkt)",
    "Trash retention (days, 0 = unlimited)",
    "Papierkorb-Aufbewahrung (Tage, 0 = unbegrenzt)",
    "Conservation dans la corbeille (jours, 0 = illimité)"
  ],
  "pollSeconds": [
    "Synchronisatie-interval (sec.)",
    "Synchronization interval (sec.)",
    "Synchronisierungsintervall (Sek.)",
    "Intervalle de synchronisation (s)"
  ],
  "notifications": [
    "Homey-meldingen bij verwijdering / defect / back-upfout",
    "Homey alerts for deletion / broken Flow / backup failure",
    "Homey-Benachrichtigungen bei Löschung, fehlerhaften Flows oder Sicherungsfehlern",
    "Notifications Homey en cas de suppression, de Flow défectueux ou d’échec de sauvegarde"
  ],
  "backupEnabled": [
    "Automatische back-ups",
    "Automatic backups",
    "Automatische Sicherungen",
    "Sauvegardes automatiques"
  ],
  "backupSchedule": [
    "Back-up planning",
    "Backup schedule",
    "Sicherungszeitplan",
    "Planification des sauvegardes"
  ],
  "interval": [
    "Iedere X uur",
    "Every X hours",
    "Alle X Stunden",
    "Toutes les X heures"
  ],
  "daily": [
    "Dagelijks",
    "Daily",
    "Täglich",
    "Quotidienne"
  ],
  "weekly": [
    "Wekelijks",
    "Weekly",
    "Wöchentlich",
    "Hebdomadaire"
  ],
  "backupTime": [
    "Tijdstip (HH:MM)",
    "Time (HH:MM)",
    "Uhrzeit (HH:MM)",
    "Heure (HH:MM)"
  ],
  "backupWeekday": [
    "Weekdag (0 = zondag, 6 = zaterdag)",
    "Weekday (0 = Sunday, 6 = Saturday)",
    "Wochentag (0 = Sonntag, 6 = Samstag)",
    "Jour de la semaine (0 = dimanche, 6 = samedi)"
  ],
  "backupTimezone": [
    "Tijdzone",
    "Time zone",
    "Zeitzone",
    "Fuseau horaire"
  ],
  "backupIntervalHours": [
    "Back-up interval (uren)",
    "Backup interval (hours)",
    "Sicherungsintervall (Stunden)",
    "Intervalle de sauvegarde (heures)"
  ],
  "backupKeep": [
    "Lokale kopieën bewaren",
    "Local copies to retain",
    "Lokale Kopien aufbewahren",
    "Nombre de copies locales à conserver"
  ],
  "backupMaxMiB": [
    "Lokale back-uplimiet (MiB)",
    "Local backup limit (MiB)",
    "Lokales Sicherungslimit (MiB)",
    "Limite des sauvegardes locales (Mio)"
  ],
  "localBackup": [
    "Back-up bewaren op Homey",
    "Store backup on Homey",
    "Sicherung auf Homey speichern",
    "Stocker les sauvegardes sur Homey"
  ],
  "destinationEnabled": [
    "Bestemming inschakelen",
    "Enable destination",
    "Ziel aktivieren",
    "Activer la destination"
  ],
  "url": [
    "WebDAV-map URL",
    "WebDAV folder URL",
    "WebDAV-Ordner-URL",
    "URL du dossier WebDAV"
  ],
  "allowHttp": [
    "HTTP expliciet toestaan (onveilig)",
    "Explicitly allow HTTP (insecure)",
    "HTTP ausdrücklich zulassen (unsicher)",
    "Autoriser explicitement HTTP (non sécurisé)"
  ],
  "clearPassword": [
    "Opgeslagen wachtwoord wissen",
    "Clear saved password",
    "Gespeichertes Passwort löschen",
    "Effacer le mot de passe enregistré"
  ],
  "keepSecret": [
    "Leeg laten om bestaand wachtwoord te behouden",
    "Leave blank to keep saved password",
    "Leer lassen, um das gespeicherte Passwort zu behalten",
    "Laisser vide pour conserver le mot de passe enregistré"
  ],
  "retentionNote": [
    "Laatste versies en favorieten worden beschermd. Daardoor kan de limiet overschreden worden. De opslag is de versleutelde archiefgrootte inclusief index, niet het totale app-proces.",
    "Latest and favorite revisions are protected, so the limit can be exceeded. Storage is encrypted archive size including index, not total app process usage.",
    "Neueste und bevorzugte Versionen sind geschützt; das Limit kann daher überschritten werden. Angezeigt wird die Größe des verschlüsselten Archivs einschließlich Index, nicht der gesamte Prozessspeicher.",
    "Les dernières versions et les favoris sont protégés ; la limite peut donc être dépassée. Le stockage correspond à la taille de l’archive chiffrée, index compris, et non à toute la mémoire utilisée par l’application."
  ],
  "overLimit": [
    "Opslaglimiet overschreden door beschermde versies.",
    "Storage limit exceeded by protected revisions.",
    "Speicherlimit durch geschützte Versionen überschritten.",
    "Limite de stockage dépassée en raison des versions protégées."
  ],
  "webStatus": [
    "Webserver",
    "Web server",
    "Webserver",
    "Serveur web"
  ],
  "running": [
    "Actief",
    "Running",
    "Aktiv",
    "En cours d’exécution"
  ],
  "stopped": [
    "Gestopt",
    "Stopped",
    "Angehalten",
    "Arrêté"
  ],
  "connected": [
    "Gesynchroniseerd",
    "Synchronized",
    "Synchronisiert",
    "Synchronisé"
  ],
  "notConnected": [
    "Nog niet gesynchroniseerd",
    "Not synchronized",
    "Nicht synchronisiert",
    "Non synchronisé"
  ],
  "at": [
    "Tijd",
    "Time",
    "Uhrzeit",
    "Heure"
  ],
  "message": [
    "Bericht",
    "Message",
    "Meldung",
    "Message"
  ],
  "level": [
    "Niveau",
    "Level",
    "Stufe",
    "Niveau"
  ],
  "select": [
    "Selecteer",
    "Select",
    "Auswählen",
    "Sélectionner"
  ],
  "working": [
    "Bezig…",
    "Working…",
    "Wird ausgeführt…",
    "Traitement en cours…"
  ],
  "saved": [
    "Opgeslagen",
    "Saved",
    "Gespeichert",
    "Enregistré"
  ],
  "success": [
    "Uitgevoerd",
    "Completed",
    "Abgeschlossen",
    "Terminé"
  ],
  "fileRequired": [
    "Selecteer eerst een bestand",
    "Select a file first",
    "Zuerst eine Datei auswählen",
    "Sélectionnez d’abord un fichier"
  ],
  "archiveHint": [
    "Een historie-import maakt geen Homey-flows aan. Herstel daarna de gewenste versies vanuit de prullenbak of historie.",
    "Importing history does not create Homey Flows. Restore the desired revisions afterwards from trash or history.",
    "Beim Import des Verlaufs werden keine Homey-Flows erstellt. Stellen Sie gewünschte Versionen anschließend aus Papierkorb oder Verlauf wieder her.",
    "L’importation de l’historique ne crée pas de Flows Homey. Restaurez ensuite les versions souhaitées depuis la corbeille ou l’historique."
  ],
  "noRefs": [
    "Geen herkenbare verwijzingen",
    "No recognized references",
    "Keine erkannten Referenzen",
    "Aucune référence reconnue"
  ],
  "current": [
    "Actueel",
    "Current",
    "Aktuell",
    "Actuel"
  ],
  "webLink": [
    "Open webinterface",
    "Open web interface",
    "Weboberfläche öffnen",
    "Ouvrir l’interface web"
  ],
  "inbound": [
    "Flows die deze flow aanroepen",
    "Flows calling this Flow",
    "Flows, die diesen Flow aufrufen",
    "Flows qui appellent ce Flow"
  ],
  "allFolders": [
    "Alle mappen",
    "All folders",
    "Alle Ordner",
    "Tous les dossiers"
  ],
  "rootFolder": [
    "Geen map",
    "No folder",
    "Kein Ordner",
    "Aucun dossier"
  ],
  "recent": [
    "Recente activiteiten",
    "Recent activity",
    "Letzte Aktivitäten",
    "Activité récente"
  ],
  "usage": [
    "Opslagverdeling",
    "Storage distribution",
    "Speicherverteilung",
    "Répartition du stockage"
  ],
  "errors": [
    "Meldingen",
    "Alerts",
    "Warnungen",
    "Alertes"
  ],
  "backupFailed": [
    "Controleer de resultaten per bestemming.",
    "Check results per destination.",
    "Ergebnisse für jedes Ziel prüfen.",
    "Vérifiez les résultats pour chaque destination."
  ],
  "confirmNew": [
    "Controleer de resultaten en schakel herstelde flows alleen handmatig in.",
    "Review results and enable restored Flows manually.",
    "Ergebnisse prüfen und wiederhergestellte Flows manuell aktivieren.",
    "Vérifiez les résultats puis activez manuellement les Flows restaurés."
  ],
  "language": [
    "Taal",
    "Language",
    "Sprache",
    "Langue"
  ],
  "navigation": [
    "Navigatie",
    "Navigation",
    "Navigation",
    "Navigation"
  ],
  "automation": [
    "Huisautomatisering",
    "Home automation",
    "Hausautomation",
    "Domotique"
  ],
  "loading": [
    "Laden…",
    "Loading…",
    "Wird geladen…",
    "Chargement…"
  ],
  "requestTimeout": [
    "De app reageert niet. Probeer het opnieuw.",
    "The app is not responding. Please try again.",
    "Die App antwortet nicht. Bitte erneut versuchen.",
    "L’application ne répond pas. Veuillez réessayer."
  ],
  "compareUnavailable": [
    "Vergelijken niet mogelijk: er bestaat maar één versie van deze Flow.",
    "Comparison unavailable: this Flow only has one version.",
    "Vergleich nicht möglich: Dieser Flow hat nur eine Version.",
    "Comparaison impossible : ce Flow ne contient qu’une seule version."
  ],
  "visual": [
    "Visuele weergave",
    "Visual view",
    "Visuelle Ansicht",
    "Vue visuelle"
  ],
  "json": [
    "JSON-code",
    "JSON code",
    "JSON-Code",
    "Code JSON"
  ],
  "viewRevision": [
    "Bekijken",
    "Inspect",
    "Ansehen",
    "Examiner"
  ],
  "unknownReferenceHelp": [
    "Dit UUID staat in een app-specifiek argument. Het kan niet veilig worden geclassificeerd of automatisch gewijzigd. Controleer de app/kaart, herstel alleen uit een back-up na controle, of koppel het ID handmatig in Migratie.",
    "This UUID appears in an app-specific argument. Its type cannot be classified or changed safely. Check the app/card, restore only from a verified backup, or map the ID manually in Migration.",
    "Diese UUID steht in einem appspezifischen Argument. Ihr Typ kann nicht sicher bestimmt oder automatisch geändert werden. Prüfe die App/Karte, stelle nur aus einer geprüften Sicherung wieder her oder ordne die ID in Migration manuell zu.",
    "Cet UUID apparaît dans un argument propre à une application. Son type ne peut pas être déterminé ni modifié automatiquement. Vérifiez l’application/la carte, restaurez uniquement depuis une sauvegarde vérifiée ou associez l’ID manuellement dans Migration."
  ],
  "preserved": [
    "Behouden als app-specifieke waarde",
    "Preserved as an app-specific value",
    "Als appspezifischer Wert erhalten",
    "Conservé comme valeur propre à l’application"
  ],
  "partialRestore": [
    "Ontbrekende apparaatkaarten verwijderen bij herstel",
    "Remove cards with missing devices during restore",
    "Karten mit fehlenden Geräten bei der Wiederherstellung entfernen",
    "Supprimer les cartes avec appareils absents lors de la restauration"
  ],
  "partialRestoreHint": [
    "De Flow wordt grotendeels hersteld. Kaarten die verwijzen naar ontbrekende apparaten worden niet aangemaakt. Controleer de Flow in Homey voordat je haar inschakelt.",
    "The Flow is restored as far as possible. Cards referencing missing devices are omitted. Review the Flow in Homey before enabling it.",
    "Der Flow wird soweit wie möglich wiederhergestellt. Karten mit fehlenden Geräten werden ausgelassen. Prüfe den Flow in Homey, bevor du ihn aktivierst.",
    "Le Flow est restauré autant que possible. Les cartes qui référencent des appareils absents sont omises. Vérifiez le Flow dans Homey avant de l’activer."
  ],
  "removedCards": [
    "overgeslagen kaarten",
    "omitted cards",
    "ausgelassene Karten",
    "cartes omises"
  ],
  "referencePath": [
    "Waar gevonden",
    "Found at",
    "Fundstelle",
    "Emplacement"
  ],
  "browseFolders": [
    "Verbinden en mappen laden",
    "Connect and load folders",
    "Verbinden und Ordner laden",
    "Se connecter et charger les dossiers"
  ],
  "folderUrl": [
    "Geselecteerde map",
    "Selected folder",
    "Ausgewählter Ordner",
    "Dossier sélectionné"
  ],
  "foldersFound": [
    "mappen gevonden",
    "folders found",
    "Ordner gefunden",
    "dossiers trouvés"
  ],
  "sort": [
    "Sorteren",
    "Sort",
    "Sortieren",
    "Trier"
  ],
  "cardConnections": [
    "Verbindingen",
    "Connections",
    "Verbindungen",
    "Connexions"
  ],
  "flowCanvas": [
    "Flow-weergave",
    "Flow view",
    "Flow-Ansicht",
    "Vue du Flow"
  ],
  "cards": [
    "kaarten",
    "cards",
    "Karten",
    "cartes"
  ],
  "connectionCount": [
    "verbindingen",
    "connections",
    "Verbindungen",
    "connexions"
  ],
  "connectionSource": [
    "Van",
    "From",
    "Von",
    "De"
  ],
  "connectionTarget": [
    "Naar",
    "To",
    "Zu",
    "Vers"
  ],
  "connectionPort": [
    "Uitgang",
    "Output",
    "Ausgang",
    "Sortie"
  ],
  "inputPort": [
    "Ingang",
    "Input",
    "Eingang",
    "Entrée"
  ],
  "flowId": [
    "Kaart-ID",
    "Card ID",
    "Karten-ID",
    "ID de carte"
  ],
  "trigger": [
    "Wanneer",
    "When",
    "Wenn",
    "Quand"
  ],
  "condition": [
    "En",
    "And",
    "Und",
    "Et"
  ],
  "action": [
    "Dan",
    "Then",
    "Dann",
    "Alors"
  ],
  "outputSuccess": [
    "Geslaagd",
    "Success",
    "Erfolgreich",
    "Succès"
  ],
  "outputTrue": [
    "Waar",
    "True",
    "Wahr",
    "Vrai"
  ],
  "outputFalse": [
    "Niet waar",
    "False",
    "Falsch",
    "Faux"
  ],
  "outputError": [
    "Fout",
    "Error",
    "Fehler",
    "Erreur"
  ],
  "raw": [
    "ongecomprimeerd",
    "raw",
    "unkomprimiert",
    "non compressé"
  ],
  "portLabel": [
    "Poort",
    "Port",
    "Port",
    "Port"
  ],
  "fileLimit": [
    "Maximaal 50 MiB",
    "Maximum 50 MiB",
    "Maximal 50 MiB",
    "Maximum 50 Mio"
  ],
  "capture": [
    "Vastgelegd",
    "Captured",
    "Erfasst",
    "Enregistré"
  ],
  "create": [
    "Aangemaakt",
    "Created",
    "Erstellt",
    "Créé"
  ],
  "update": [
    "Bijgewerkt",
    "Updated",
    "Aktualisiert",
    "Mis à jour"
  ],
  "delete": [
    "Verwijderd",
    "Deleted",
    "Gelöscht",
    "Supprimé"
  ],
  "before-restore": [
    "Vóór herstel",
    "Before restore",
    "Vor Wiederherstellung",
    "Avant restauration"
  ],
  "pre-restore": [
    "Veiligheidsversie",
    "Safety revision",
    "Sicherheitsversion",
    "Version de sécurité"
  ],
  "restored": [
    "Hersteld",
    "Restored",
    "Wiederhergestellt",
    "Restauré"
  ],
  "imported": [
    "Geïmporteerd",
    "Imported",
    "Importiert",
    "Importé"
  ],
  "import-history": [
    "Historie geïmporteerd",
    "History imported",
    "Verlauf importiert",
    "Historique importé"
  ],
  "restore-error": [
    "Herstelfout",
    "Restore error",
    "Wiederherstellungsfehler",
    "Erreur de restauration"
  ],
  "backup": [
    "Back-up",
    "Backup",
    "Sicherung",
    "Sauvegarde"
  ],
  "info": [
    "Informatie",
    "Information",
    "Information",
    "Information"
  ],
  "warning": [
    "Waarschuwing",
    "Warning",
    "Warnung",
    "Avertissement"
  ],
  "error": [
    "Fout",
    "Error",
    "Fehler",
    "Erreur"
  ],
  "expired": [
    "Verlopen",
    "Expired",
    "Abgelaufen",
    "Expiré"
  ],
  "devices": [
    "Apparaten",
    "Devices",
    "Geräte",
    "Appareils"
  ],
  "apps": [
    "Apps",
    "Apps",
    "Apps",
    "Applications"
  ],
  "variables": [
    "Variabelen",
    "Variables",
    "Variablen",
    "Variables"
  ],
  "tokens": [
    "Tokens",
    "Tokens",
    "Token",
    "Jetons"
  ],
  "triggers": [
    "Triggers",
    "Triggers",
    "Auslöser",
    "Déclencheurs"
  ],
  "conditions": [
    "Voorwaarden",
    "Conditions",
    "Bedingungen",
    "Conditions"
  ],
  "actions": [
    "Acties",
    "Actions",
    "Aktionen",
    "Actions"
  ],
  "folders": [
    "Mappen",
    "Folders",
    "Ordner",
    "Dossiers"
  ],
  "cardSearch": [
    "Zoeken in flowkaarten",
    "Search Flow cards",
    "Flow-Karten durchsuchen",
    "Rechercher dans les cartes"
  ],
  "searchCardHint": [
    "Zoek in kaart-ID's, argumenten, apparaatnamen en appnamen.",
    "Search card IDs, arguments, device and app names.",
    "Karten-IDs, Argumente, Geräte- und App-Namen durchsuchen.",
    "Rechercher les ID de cartes, arguments, noms d’appareils et d’applications."
  ],
  "includeHistory": [
    "Ook vorige versies en prullenbak",
    "Include earlier versions and trash",
    "Frühere Versionen und Papierkorb einschließen",
    "Inclure les versions précédentes et la corbeille"
  ],
  "searchTerm": [
    "Zoekterm",
    "Search term",
    "Suchbegriff",
    "Terme de recherche"
  ],
  "searchNow": [
    "Zoeken",
    "Search",
    "Suchen",
    "Rechercher"
  ],
  "card": [
    "Kaart",
    "Card",
    "Karte",
    "Carte"
  ],
  "matches": [
    "Gevonden kaarten",
    "Matching cards",
    "Gefundene Karten",
    "Cartes trouvées"
  ],
  "truncated": [
    "Alleen de eerste 500 resultaten worden getoond. Verfijn je zoekopdracht.",
    "Only the first 500 results are displayed. Refine your search.",
    "Nur die ersten 500 Ergebnisse werden angezeigt. Suche verfeinern.",
    "Seuls les 500 premiers résultats sont affichés. Affinez votre recherche."
  ],
  "scanned": [
    "Gecontroleerde versies",
    "Scanned revisions",
    "Geprüfte Versionen",
    "Versions analysées"
  ],
  "openFlow": [
    "Open flow",
    "Open Flow",
    "Flow öffnen",
    "Ouvrir le Flow"
  ],
  "optimization": [
    "Optimalisatie",
    "Optimization",
    "Optimierung",
    "Optimisation"
  ],
  "analysis": [
    "Automatische foutanalyse",
    "Automatic diagnostics",
    "Automatische Fehleranalyse",
    "Diagnostic automatique"
  ],
  "analysisNote": [
    "Structurele diagnose: ontbrekende koppelingen, Homey isBroken(), kaartverbindingen en mogelijke optimalisaties. Dit is geen uitvoeringslogboek.",
    "Structural diagnostics: missing references, Homey isBroken(), card connections and potential optimizations. This is not an execution log.",
    "Strukturelle Diagnose: fehlende Referenzen, Homey isBroken(), Kartenverbindungen und mögliche Optimierungen. Kein Ausführungsprotokoll.",
    "Diagnostic structurel : références manquantes, isBroken() de Homey, connexions et optimisations possibles. Ce n’est pas un journal d’exécution."
  ],
  "analysisAt": [
    "Laatste analyse",
    "Last analysis",
    "Letzte Analyse",
    "Dernière analyse"
  ],
  "runAnalysis": [
    "Analyse vernieuwen",
    "Refresh analysis",
    "Analyse aktualisieren",
    "Actualiser l’analyse"
  ],
  "autoAnalysis": [
    "Automatische foutanalyse inschakelen",
    "Enable automatic diagnostics",
    "Automatische Fehleranalyse aktivieren",
    "Activer le diagnostic automatique"
  ],
  "analysisIntervalMinutes": [
    "Analyse-interval (minuten)",
    "Analysis interval (minutes)",
    "Analyseintervall (Minuten)",
    "Intervalle d’analyse (minutes)"
  ],
  "finding": [
    "Bevinding",
    "Finding",
    "Befund",
    "Constat"
  ],
  "recommendation": [
    "Aanbeveling",
    "Recommendation",
    "Empfehlung",
    "Recommandation"
  ],
  "suggestion": [
    "Optimalisatievoorstel",
    "Optimization suggestion",
    "Optimierungsvorschlag",
    "Suggestion d’optimisation"
  ],
  "warnings": [
    "Waarschuwingen",
    "Warnings",
    "Warnungen",
    "Avertissements"
  ],
  "noFindings": [
    "Geen bevindingen in deze categorie.",
    "No findings in this category.",
    "Keine Befunde in dieser Kategorie.",
    "Aucun constat dans cette catégorie."
  ],
  "optNote": [
    "Wijzigingen zijn voorstellen, geen automatische aanpassingen. Controleer het gedrag van de flow voordat je kaarten verwijdert.",
    "Suggestions only; no automatic changes. Verify Flow behavior before removing cards.",
    "Nur Vorschläge, keine automatischen Änderungen. Flow-Verhalten vor dem Entfernen von Karten prüfen.",
    "Propositions uniquement, aucune modification automatique. Vérifiez le comportement du Flow avant de supprimer des cartes."
  ],
  "homeyBroken": [
    "Homey meldt een defecte flow",
    "Homey reports a broken Flow",
    "Homey meldet einen defekten Flow",
    "Homey signale un Flow défectueux"
  ],
  "missingDevice": [
    "Ontbrekend apparaat",
    "Missing device",
    "Fehlendes Gerät",
    "Appareil manquant"
  ],
  "missingDependency": [
    "Ontbrekende afhankelijkheid",
    "Missing dependency",
    "Fehlende Abhängigkeit",
    "Dépendance manquante"
  ],
  "unverifiedReference": [
    "Onbevestigde verwijzing",
    "Unverified reference",
    "Nicht bestätigte Referenz",
    "Référence non vérifiée"
  ],
  "noActions": [
    "Geen actiekaarten",
    "No action cards",
    "Keine Aktionskarten",
    "Aucune carte d’action"
  ],
  "duplicateAction": [
    "Identieke actiekaarten",
    "Identical action cards",
    "Identische Aktionskarten",
    "Cartes d’action identiques"
  ],
  "duplicateCondition": [
    "Identieke voorwaarden",
    "Identical conditions",
    "Identische Bedingungen",
    "Conditions identiques"
  ],
  "danglingCard": [
    "Verbinding naar ontbrekende kaart",
    "Connection to missing card",
    "Verbindung zu fehlender Karte",
    "Connexion vers une carte manquante"
  ],
  "unreachableCard": [
    "Mogelijk onbereikbare kaart",
    "Potentially unreachable card",
    "Möglicherweise unerreichbare Karte",
    "Carte potentiellement inaccessible"
  ],
  "duplicateFlow": [
    "Mogelijk dubbele flow",
    "Potential duplicate Flow",
    "Möglicherweise doppelter Flow",
    "Flow potentiellement dupliqué"
  ],
  "flowCycle": [
    "Mogelijke lus tussen flows",
    "Potential loop between Flows",
    "Mögliche Schleife zwischen Flows",
    "Boucle potentielle entre Flows"
  ],
  "advice_homeyBroken": [
    "Open de flow in Homey en herstel ontbrekende kaarten of tokens.",
    "Open the Flow in Homey and repair missing cards or tokens.",
    "Flow in Homey öffnen und fehlende Karten oder Token reparieren.",
    "Ouvrez le Flow dans Homey et réparez les cartes ou jetons manquants."
  ],
  "advice_missingDevice": [
    "Voeg het apparaat toe aan Homey of koppel de flow aan een bestaand apparaat.",
    "Add the device to Homey or remap the Flow to an existing device.",
    "Gerät zu Homey hinzufügen oder einem vorhandenen Gerät zuordnen.",
    "Ajoutez l’appareil à Homey ou associez le Flow à un appareil existant."
  ],
  "advice_missingDependency": [
    "Controleer de app, variabele, kaart, map, token of gekoppelde flow.",
    "Check the app, variable, card, folder, token or linked Flow.",
    "App, Variable, Karte, Ordner, Token oder verknüpften Flow prüfen.",
    "Vérifiez l’application, la variable, la carte, le dossier, le jeton ou le Flow associé."
  ],
  "advice_unverifiedReference": [
    "Controleer de verwijzing en de beschikbaarheid van de Homey-inventaris.",
    "Verify the reference and the availability of the Homey inventory.",
    "Referenz und Verfügbarkeit des Homey-Inventars prüfen.",
    "Vérifiez la référence et la disponibilité de l’inventaire Homey."
  ],
  "advice_noActions": [
    "Controleer of deze flow nog nodig is of acties mist.",
    "Check whether this Flow is still needed or lacks actions.",
    "Prüfen, ob der Flow noch benötigt wird oder Aktionen fehlen.",
    "Vérifiez si ce Flow est encore nécessaire ou si des actions manquent."
  ],
  "advice_duplicateAction": [
    "Controleer of de herhaalde actie bewust is toegevoegd; verwijder alleen indien veilig.",
    "Check whether the repeated action is intentional; remove only if safe.",
    "Prüfen, ob die wiederholte Aktion beabsichtigt ist; nur sicher entfernen.",
    "Vérifiez si l’action répétée est intentionnelle ; supprimez-la uniquement si cela ne présente aucun risque."
  ],
  "advice_duplicateCondition": [
    "Controleer op overbodige voorwaarden zonder de logica te wijzigen.",
    "Check for redundant conditions without changing the intended logic.",
    "Auf überflüssige Bedingungen prüfen, ohne die beabsichtigte Logik zu ändern.",
    "Recherchez les conditions redondantes sans modifier la logique prévue."
  ],
  "advice_danglingCard": [
    "Herstel de verbinding in de Advanced Flow-editor.",
    "Repair the connection in the Advanced Flow editor.",
    "Verbindung im Advanced-Flow-Editor reparieren.",
    "Réparez la connexion dans l’éditeur Advanced Flow."
  ],
  "advice_unreachableCard": [
    "Controleer of de kaart vanaf een trigger of startkaart bereikt kan worden.",
    "Check whether the card can be reached from a trigger or start card.",
    "Prüfen, ob die Karte von einem Trigger oder einer Startkarte erreichbar ist.",
    "Vérifiez si la carte est accessible depuis un déclencheur ou une carte de démarrage."
  ],
  "advice_duplicateFlow": [
    "Vergelijk de flows en controleer of ze beide nodig zijn.",
    "Compare the Flows and verify whether both are needed.",
    "Flows vergleichen und prüfen, ob beide benötigt werden.",
    "Comparez les Flows et vérifiez si les deux sont nécessaires."
  ],
  "advice_flowCycle": [
    "Controleer op herhaalde aanroepen; voeg zo nodig een voorwaarde of timer toe.",
    "Check repeated calls; add a guard or timer if appropriate.",
    "Wiederholte Aufrufe prüfen und bei Bedarf eine Bedingung oder einen Timer hinzufügen.",
    "Vérifiez les appels répétés ; ajoutez une condition ou un minuteur si nécessaire."
  ],
  "migration": [
    "Migratiewizard",
    "Migration wizard",
    "Migrationsassistent",
    "Assistant de migration"
  ],
  "migrationNote": [
    "Exporteer alle actuele flows op de oude Homey. Voeg apparaten en apps eerst toe op de nieuwe Homey. Importeer daarna het ZIP-bestand en koppel ontbrekende ID's.",
    "Export all current Flows on the old Homey. Add devices and apps to the new Homey first. Then import the ZIP and map missing IDs.",
    "Alle aktuellen Flows auf dem alten Homey exportieren. Geräte und Apps zuerst auf dem neuen Homey hinzufügen. Dann ZIP importieren und fehlende IDs zuordnen.",
    "Exportez les Flows actuels de l’ancien Homey. Ajoutez d’abord les appareils et applications au nouveau Homey. Importez ensuite le ZIP et associez les ID manquants."
  ],
  "fullBackup": [
    "Back-up van alle actuele flows",
    "Backup of all current Flows",
    "Sicherung aller aktuellen Flows",
    "Sauvegarde de tous les Flows actuels"
  ],
  "fullBackupNote": [
    "Download een actuele, volledige ZIP van alle standaard- en Advanced Flows. De nieuwste versie en apparaat-ID's worden meegenomen; verwijderde flows niet.",
    "Download a fresh ZIP of every current standard and Advanced Flow, including the latest versions and device IDs, excluding deleted Flows.",
    "Aktuelle ZIP aller Standard- und Advanced Flows mit neuesten Versionen und Geräte-IDs herunterladen; gelöschte Flows sind ausgeschlossen.",
    "Téléchargez un ZIP de tous les Flows standard et Advanced actuels avec les dernières versions et ID d’appareils, hors Flows supprimés."
  ],
  "restoreAll": [
    "Alle actuele flows herstellen (bestaande overschrijven, ontbrekende aanmaken)",
    "Restore all live Flows (overwrite existing, create missing)",
    "Alle aktuellen Flows wiederherstellen (vorhandene überschreiben, fehlende erstellen)",
    "Restaurer tous les Flows actifs (écraser les existants, créer les manquants)"
  ],
  "preflight": [
    "Importcontrole uitvoeren",
    "Run import preflight",
    "Importprüfung ausführen",
    "Lancer le contrôle préalable"
  ],
  "preflightNote": [
    "Geen flow wordt aangemaakt of overschreven zolang een herkende koppeling ontbreekt of niet geverifieerd kan worden.",
    "No Flow is created or overwritten while a recognized reference is missing or unverified.",
    "Kein Flow wird erstellt oder überschrieben, solange eine erkannte Referenz fehlt oder nicht verifiziert werden kann.",
    "Aucun Flow n’est créé ou écrasé tant qu’une référence reconnue manque ou ne peut pas être vérifiée."
  ],
  "preflightPassed": [
    "Controle geslaagd",
    "Preflight passed",
    "Prüfung bestanden",
    "Contrôle réussi"
  ],
  "preflightBlocked": [
    "Herstel geblokkeerd",
    "Restore blocked",
    "Wiederherstellung blockiert",
    "Restauration bloquée"
  ],
  "recheckRequired": [
    "Instellingen gewijzigd: voer de controle opnieuw uit.",
    "Settings changed: run preflight again.",
    "Einstellungen geändert: Prüfung erneut ausführen.",
    "Paramètres modifiés : relancez le contrôle."
  ],
  "deviceInventoryUnavailable": [
    "Apparatenlijst kon niet worden gecontroleerd.",
    "Device inventory could not be verified.",
    "Geräteinventar konnte nicht geprüft werden.",
    "L’inventaire des appareils n’a pas pu être vérifié."
  ],
  "deviceInventoryVerified": [
    "Apparatenlijst opgehaald",
    "Device inventory retrieved",
    "Geräteinventar abgerufen",
    "Inventaire des appareils récupéré"
  ],
  "deviceBlocked": [
    "Apparaat ontbreekt of kan niet worden geverifieerd.",
    "Device is missing or cannot be verified.",
    "Gerät fehlt oder kann nicht verifiziert werden.",
    "L’appareil manque ou ne peut pas être vérifié."
  ],
  "referenceBlocked": [
    "Afhankelijkheid ontbreekt of kan niet worden geverifieerd.",
    "Reference is missing or cannot be verified.",
    "Referenz fehlt oder kann nicht verifiziert werden.",
    "La référence manque ou ne peut pas être vérifiée."
  ],
  "targetMissing": [
    "Doelflow bestaat niet.",
    "Target Flow does not exist.",
    "Ziel-Flow existiert nicht.",
    "Le Flow cible n’existe pas."
  ],
  "targetType": [
    "Doelflow is van een ander type.",
    "Target Flow has a different type.",
    "Ziel-Flow hat einen anderen Typ.",
    "Le Flow cible est d’un autre type."
  ],
  "duplicateTarget": [
    "Meerdere flows hebben dezelfde doel-ID.",
    "Multiple Flows share the same target ID.",
    "Mehrere Flows haben dieselbe Ziel-ID.",
    "Plusieurs Flows ont le même ID cible."
  ],
  "migrationCycle": [
    "Cyclische afhankelijkheid met nieuwe Flow-ID's; maak de benodigde doel-flows eerst handmatig aan.",
    "Cyclic dependency involving new Flow IDs; create the required target Flows manually first.",
    "Zyklische Abhängigkeit mit neuen Flow-IDs; erforderliche Ziel-Flows zuerst manuell erstellen.",
    "Dépendance cyclique avec de nouveaux ID ; créez d’abord manuellement les Flows cibles nécessaires."
  ],
  "planned": [
    "Wordt aangemaakt",
    "Planned creation",
    "Wird erstellt",
    "Création prévue"
  ],
  "unclassified": [
    "Onbekend ID",
    "Unclassified ID",
    "Unbekannte ID",
    "ID non classé"
  ],
  "existingMapping": [
    "Geselecteerde koppeling",
    "Selected mapping",
    "Gewählte Zuordnung",
    "Correspondance sélectionnée"
  ],
  "mapMissing": [
    "Ontbrekende ID's koppelen",
    "Map missing IDs",
    "Fehlende IDs zuordnen",
    "Associer les ID manquants"
  ],
  "mappingHint": [
    "Kies het bestaande doelapparaat op naam. Een suggestie moet je zelf bevestigen.",
    "Select the existing target device by name. Suggestions require your confirmation.",
    "Vorhandenes Zielgerät nach Namen auswählen. Vorschläge selbst bestätigen.",
    "Sélectionnez l’appareil cible existant par son nom. Confirmez vous-même les suggestions."
  ],
  "mappingSuggestion": [
    "Voorgestelde match",
    "Suggested match",
    "Vorgeschlagene Zuordnung",
    "Correspondance suggérée"
  ],
  "noMapping": [
    "Geen passend doel. Voeg het apparaat toe aan Homey en controleer opnieuw.",
    "No matching target. Add the device to Homey and run preflight again.",
    "Kein passendes Ziel. Gerät zu Homey hinzufügen und erneut prüfen.",
    "Aucune cible correspondante. Ajoutez l’appareil à Homey et relancez le contrôle."
  ],
  "removeMapping": [
    "Koppeling verwijderen",
    "Remove mapping",
    "Zuordnung entfernen",
    "Supprimer la correspondance"
  ],
  "includeDeleted": [
    "Ook verwijderde flows herstellen",
    "Restore deleted Flows too",
    "Gelöschte Flows ebenfalls wiederherstellen",
    "Restaurer aussi les Flows supprimés"
  ],
  "excludedDeleted": [
    "Verwijderde flows overgeslagen",
    "Deleted Flows excluded",
    "Gelöschte Flows ausgeschlossen",
    "Flows supprimés exclus"
  ],
  "preflightHistory": [
    "Historie-import slaat alleen archiefdata op. Er worden geen Homey-flows aangemaakt.",
    "History import stores archive data only. It creates no Homey Flows.",
    "Verlaufsimport speichert nur Archivdaten und erstellt keine Homey-Flows.",
    "L’importation de l’historique stocke uniquement les archives et ne crée aucun Flow Homey."
  ],
  "partialRestore": [
    "Sommige flows zijn niet hersteld. Controleer de resultaten voordat je opnieuw probeert.",
    "Some Flows were not restored. Review the results before retrying.",
    "Einige Flows wurden nicht wiederhergestellt. Ergebnisse vor einem neuen Versuch prüfen.",
    "Certains Flows n’ont pas été restaurés. Vérifiez les résultats avant de réessayer."
  ],
  "verifyLimit": [
    "De controle herkent standaard Homey-verwijzingen en expliciete apparaat-ID's. Verborgen verwijzingen in scripts of app-specifieke vrije tekst kunnen niet volledig worden gegarandeerd.",
    "Checks recognize standard Homey references and explicit device IDs. Hidden references in scripts or app-specific free text cannot be fully guaranteed.",
    "Die Prüfung erkennt Standard-Homey-Referenzen und explizite Geräte-IDs. Versteckte Referenzen in Skripten oder App-Freitext können nicht vollständig garantiert werden.",
    "Le contrôle reconnaît les références Homey standard et les ID explicites. Les références cachées dans les scripts ou le texte libre propre à une application ne peuvent pas être garanties."
  ]
};
let state=null,page='dashboard',selection=new Set(),locale='nl',native=null,detail=null,busy=false;
const languages=['nl','en','de','fr'];
const languageOptions=[['nl','Nederlands'],['en','English'],['de','Deutsch'],['fr','Français']];
const localeTags={nl:'nl-NL',en:'en-GB',de:'de-DE',fr:'fr-FR'};
const t=k=>glossary[k]?.[languages.indexOf(locale)]||glossary[k]?.[1]||k;
const fmt=n=>{if(n==null)return '—';const units=['B','KiB','MiB','GiB'];let u=0;while(n>=1024&&u<3){n/=1024;u++;}return n.toLocaleString(locale,{maximumFractionDigits:u?2:0})+' '+units[u];};
const time=x=>x?new Date(x).toLocaleString(localeTags[locale]||'en-GB'):'—';
const el=(tag,c,...children)=>D(tag,{class:c},...children);
const btn=(k,fn,c='secondary')=>D('button',{type:'button',class:c,on:{click:()=>act(fn)}},t(k));
const tag=(v,c='')=>el('span','tag '+c,v);
function toast(message,error=false){const n=$('#toast');n.className='notice '+(error?'error':'');n.textContent=message;}
async function act(fn){if(busy)return;busy=true;try{await fn();}catch(e){toast(e.message||String(e),true);if($('#dialog').open){const modal=$('#modal');modal.prepend(el('div','notice error',e.message||String(e)));}}finally{busy=false;}}
async function api(action,body={}){const request={action,...body},timeout=20000;if(native)return new Promise((resolve,reject)=>{let settled=false;const finish=(err,data)=>{if(settled)return;settled=true;clearTimeout(timer);err?reject(Error(err.message||String(err))):resolve(data);};const timer=setTimeout(()=>finish(Error(t('requestTimeout'))),timeout);try{const result=native.api('POST','/manage',request,finish);if(result&&typeof result.then==='function')result.then(data=>finish(null,data),finish);}catch(e){finish(e);}});const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);try{const r=await fetch('/api/manage',{method:'POST',headers:{'Content-Type':'application/json','X-Flow-Manager':'1'},body:JSON.stringify(request),signal:controller.signal});const j=await r.json();if(!r.ok||j.error)throw Error(j.error||r.statusText);return j;}catch(e){if(e.name==='AbortError')throw Error(t('requestTimeout'));throw e;}finally{clearTimeout(timer);}}
function table(head,rows){return el('div','table-wrap',el('table','table',el('thead','',el('tr','',head.map(h=>D('th',{},h)))),el('tbody','',rows.map(r=>el('tr','',r.map(c=>D('td',{},c)))))));}
function card(title,...children){return el('section','card',title?D('h2',{},title):null,...children);}
function notice(key,kind=''){return el('div','notice '+kind,t(key));}
function metric(key,value,sub=''){return el('div','card metric',D('small',{},t(key)),D('strong',{},value),D('span',{},sub));}
function select(options,value,on){const s=D('select',{on:on?{change:e=>on(e.target.value)}:{}},options.map(([v,l])=>D('option',{value:v},l)));s.value=value??options[0]?.[0];return s;}
function field(label,input,hint){return el('label','field',t(label),input,hint?D('small',{},t(hint)):null);}
function check(label,value=false){const x=D('input',{type:'checkbox',checked:value});return {input:x,node:el('label','check',x,t(label))};}
function modal(title,...body){const d=$('#dialog');$('#modal').replaceChildren(el('div','modal-head',D('h2',{},title),btn('close',()=>d.close())),...body);if(!d.open)d.showModal();}
function download(result){const raw=atob(result.data),data=Uint8Array.from(raw,c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([data],{type:result.mime})),a=D('a',{href:url,download:result.filename});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
async function reload(render=true){state=await api('overview');if(!locale)locale=state.settings.language;$('#status-label').textContent=t(state.status.syncedAt?'connected':'notConnected');$('#status-dot').classList.toggle('ok',!!state.status.syncedAt&&!state.status.error);if(render)draw();}
function go(p){page=p;detail=null;selection.clear();draw();}
const navs=[['dashboard','▦'],['flows','⌘'],['cardSearch','⌕'],['trash','♲'],['health','✓'],['optimization','⚡'],['backups','⇩'],['migration','⇄'],['log','☷'],['settings','⚙']];
function draw(){if(!state)return;document.documentElement.lang=locale;$('#lang').value=locale;$('#lang').setAttribute('aria-label',t('language'));$('#nav').setAttribute('aria-label',t('navigation'));$('#refresh').setAttribute('aria-label',t('refresh'));$('#status-label').textContent=t(state.status.syncedAt?'connected':'notConnected');$('#brand-subtitle').textContent=t('automation');$('#heading').textContent=detail?detail.name:t(page);$('#nav').replaceChildren(...navs.map(([k,icon])=>D('button',{class:page===k?'active':'',on:{click:()=>go(k)}},el('span','nav-icon',icon),t(k))));const c=$('#content');c.replaceChildren();if(state.overLimit)c.append(notice('overLimit','warn'));if(state.status.error)c.append(el('div','notice error',state.status.error));if(detail){const fresh=state.entries.find(e=>e.key===detail.key);if(fresh){detail=fresh;c.append(flowDetail(fresh));return;}detail=null;}c.append(({dashboard,flows:()=>flowList(false),trash:()=>flowList(true),health:healthPage,optimization:()=>analysisPage(true),cardSearch:searchPage,migration:migrationPage,backups:backupPage,log:logPage,settings:settingsPage}[page]||dashboard)());}
function dashboard(){const active=state.entries.filter(e=>!e.deletedAt),trash=state.entries.filter(e=>e.deletedAt),v=state.entries.reduce((n,e)=>n+e.versions.length,0);const usage=el('div','stack',...[[t('standard'),active.filter(e=>e.type==='standard')],[t('advanced'),active.filter(e=>e.type==='advanced')],[t('trash'),trash]].map(([label,entries])=>{const n=entries.reduce((a,e)=>a+e.storageBytes,0);const bar=el('span','');bar.className='bar-fill';const progress=D('progress',{value:n,max:Math.max(state.archiveBytes,1),style:null});return el('div','stack',el('div','row between',label,D('strong',{},fmt(n))),progress);}));
 return el('div','stack',el('div','toolbar',btn('sync',async()=>{await api('sync');await reload();toast(t('success'));},''),btn('manualBackup',async()=>{const r=await api('backup');await reload();showResult(r);})),el('div','grid',metric('active',active.length,t('lastSync')+': '+time(state.status.syncedAt)),metric('versions',v),metric('storage',fmt(state.archiveBytes),t('backupStorage')+': '+fmt(state.localBackupBytes)),metric('deleted',trash.length)),el('div','grid two',card(t('usage'),usage,D('small',{},t('retentionNote'))),card(t('webStatus'),tag(state.web.listening?t('running'):t('stopped'),state.web.listening?'':'warn'),D('p',{},t('portLabel')+': '+state.web.port),...state.web.addresses.map(ip=>D('p',{},D('a',{href:'http://'+ip+':'+state.web.port,target:'_blank',rel:'noopener noreferrer'},'http://'+ip+':'+state.web.port))),D('small',{},t('lastBackup')+': '+time(state.lastBackup)),state.web.error?el('p','muted',state.web.error):null)),card(t('recent'),logRows(state.log.slice(0,8))));}
function flowName(e){return el('div','',el('div','flow-name',e.name),el('div','flow-id',e.id));}
function flowList(deleted){const area=el('div','');let sortKey='name',sortDirection=1;const q=D('input',{class:'grow',placeholder:t('search'),on:{input:()=>list()}});const filter=select([['',t('all')],['standard',t('standard')],['advanced',t('advanced')]],'',()=>list());const folders=[...new Set(state.entries.filter(e=>!!e.deletedAt===deleted).map(e=>e.folder||''))];const fold=select([['*',t('allFolders')],...folders.map(f=>[f,state.folderNames?.[f]||f||t('rootFolder')])],'*',()=>list());const value=(row,key)=>key==='versions'?row.versions.length:key==='storageBytes'?row.storageBytes:key==='state'?(deleted?row.deletedAt||'':row.enabled?'1':'0'):row[key]||'';const heading=(label,key)=>D('button',{type:'button',class:'table-sort',title:t('sort')+' '+label,on:{click:()=>{sortDirection=sortKey===key?-sortDirection:1;sortKey=key;list();}}},label,sortKey===key?(sortDirection>0?' ↑':' ↓'):'');function list(){const e=state.entries.filter(e=>!!e.deletedAt===deleted&&(!filter.value||e.type===filter.value)&&(fold.value==='*'||(e.folder||'')===fold.value)&&(e.name+' '+e.id).toLowerCase().includes(q.value.toLowerCase())).sort((a,b)=>{const av=value(a,sortKey),bv=value(b,sortKey);return (typeof av==='number'&&typeof bv==='number'?av-bv:String(av).localeCompare(String(bv),locale,{numeric:true,sensitivity:'base'}))*sortDirection;});const all=D('input',{type:'checkbox',checked:e.length>0&&e.every(x=>selection.has(x.key)),on:{change:event=>{e.forEach(x=>event.target.checked?selection.add(x.key):selection.delete(x.key));list();}}});area.replaceChildren(e.length?table([all,heading(t('name'),'name'),heading(t('type'),'type'),heading(t('versions'),'versions'),heading(t('size'),'storageBytes'),heading(t('state'),'state'),''],e.map(row=>[D('input',{type:'checkbox',checked:selection.has(row.key),on:{change:event=>event.target.checked?selection.add(row.key):selection.delete(row.key)}}),flowName(row),tag(t(row.type)),row.versions.length,fmt(row.storageBytes),tag(deleted?time(row.deletedAt):t(row.enabled?'enabled':'disabled'),row.enabled&&!deleted?'':'neutral'),btn('open',()=>{detail=row;draw();},'small secondary')])):el('div','empty',t('empty')));}
 list();return card(null,el('div','toolbar',q,filter,fold),el('div','toolbar',btn('exportSelected',async()=>{if(!selection.size)throw Error(t('select'));download(await api('exportArchive',{keys:[...selection]}));}),btn('bulk',()=>{if(!selection.size)throw Error(t('select'));restoreDialog({bulk:true,keys:[...selection],deleted});}),btn('import',()=>go('migration'))),area);}
const flowRole=(cardNode)=>cardNode.type==='condition'?'condition':cardNode.type==='action'?'action':cardNode.type==='trigger'||cardNode.type==='start'?'trigger':cardNode.type||'action';
const flowPort=field=>t(['outputSuccess','outputTrue','outputFalse','outputError'].includes(field)?field:field.toLowerCase().startsWith('input')?'inputPort':'connectionPort');
function localizedText(value){if(typeof value==='string')return value;if(value&&typeof value==='object')return value[locale]||value.en||Object.values(value).find(x=>typeof x==='string')||'';return '';}
function connectionTargets(value,out=[]){if(typeof value==='string')out.push(value);else if(Array.isArray(value))value.forEach(x=>connectionTargets(x,out));else if(value&&typeof value==='object')Object.values(value).forEach(x=>connectionTargets(x,out));return out;}
function flowConnections(flow){
 const ids=new Set(Object.keys(flow.cards||{})),found=new Map();
 for(const [key,node] of Object.entries(flow.cards||{}))for(const [field,value] of Object.entries(node)){
  if(!/^(?:input|inputs|output|outputs|outputSuccess|outputTrue|outputFalse|outputError)$/i.test(field))continue;
  for(const target of connectionTargets(value))if(ids.has(target)){
   const from=field.toLowerCase().startsWith('input')?target:key,to=field.toLowerCase().startsWith('input')?key:target,signature=from+'|'+to+'|'+field;
   found.set(signature,{from,to,field});
  }
 }
 return [...found.values()];
}
function viewCard(meta,node,key){
 const kind=flowRole(node),owner=(meta?.ownerUri||node.ownerUri||node.uri||'').replace(/^homey:(?:app|manager):/,'');
 return el('div','homey-flow-card '+kind,
  el('div','homey-flow-kind',el('span','homey-flow-kind-icon',kind==='trigger'?'▶':kind==='condition'?'✓':'●'),D('small',{},t(kind==='trigger'?'trigger':kind==='condition'?'condition':'action'))),
  D('strong',{class:'homey-flow-card-title'},localizedText(meta?.title)||localizedText(node.title)||node.id||node.type||key),
  owner?D('small',{class:'homey-flow-card-owner'},owner):null,
  meta?.deviceNames?.length?D('small',{class:'homey-flow-device-names'},meta.deviceNames.join(' · ')):null,
  D('code',{class:'homey-flow-card-id',title:t('flowId')+': '+key},key));
}
function standardFlowView(r){
 const metadata=new Map((r.cards||[]).map(c=>[c.key,c])),groups=[['trigger',[r.flow.trigger].filter(Boolean).map(x=>['trigger',x])],['condition',(r.flow.conditions||[]).map((x,i)=>['conditions/'+i,x])],['action',(r.flow.actions||[]).map((x,i)=>['actions/'+i,x])]];
 return el('div','homey-flow-stage-grid',...groups.map(([kind,nodes])=>el('section','homey-flow-lane',D('h3',{},t(kind)),nodes.length?nodes.map(([key,node])=>viewCard(metadata.get(key),node,key)):D('small',{},'—'))));
}
function advancedFlowView(r){
 const entries=Object.entries(r.flow.cards||{}),metadata=new Map((r.cards||[]).map(c=>[c.key,c])),connections=flowConnections(r.flow);
 const xs=entries.map(([,n])=>Number(n.x)||0),ys=entries.map(([,n])=>Number(n.y)||0),minX=Math.min(0,...xs),minY=Math.min(0,...ys),maxX=Math.max(600,...xs),maxY=Math.max(180,...ys);
 const scale=1,cardWidth=224,cardHeight=118,width=Math.max(820,(maxX-minX)*scale+cardWidth+80),height=Math.max(420,(maxY-minY)*scale+cardHeight+100);
 const positions=new Map(entries.map(([key,node])=>[key,{x:40+(Number(node.x||0)-minX)*scale,y:40+(Number(node.y||0)-minY)*scale}]));
 const canvas=el('div','homey-flow-canvas');canvas.style.width=width+'px';canvas.style.height=height+'px';
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('class','homey-flow-lines');svg.setAttribute('viewBox','0 0 '+width+' '+height);
 for(const link of connections){
  const a=positions.get(link.from),b=positions.get(link.to);if(!a||!b)continue;
  const x1=a.x+cardWidth,y1=a.y+cardHeight/2,x2=b.x,y2=b.y+cardHeight/2,bend=Math.max(42,Math.abs(x2-x1)*.45);
  const path=document.createElementNS(ns,'path');path.setAttribute('d','M '+x1+' '+y1+' C '+(x1+bend)+' '+y1+', '+(x2-bend)+' '+y2+', '+x2+' '+y2);path.setAttribute('class','homey-flow-line '+flowRole(r.flow.cards[link.from]||{}));svg.append(path);
  for(const [x,y] of [[x1,y1],[x2,y2]]){const point=document.createElementNS(ns,'circle');point.setAttribute('cx',x);point.setAttribute('cy',y);point.setAttribute('r','5');point.setAttribute('class','homey-flow-point');svg.append(point);}
 }
 canvas.append(svg);
 for(const [key,node] of entries){const position=positions.get(key),cardNode=viewCard(metadata.get(key),node,key);cardNode.classList.add('homey-flow-positioned');cardNode.style.left=position.x+'px';cardNode.style.top=position.y+'px';canvas.append(cardNode);}
 const sourceName=id=>localizedText(metadata.get(id)?.title)||r.flow.cards[id]?.id||id;
 const rows=connections.map(link=>[el('div','connection-card',D('strong',{},sourceName(link.from)),D('small',{},t('connectionSource'))),tag(flowPort(link.field)),el('div','connection-card',D('strong',{},sourceName(link.to)),D('small',{},t('connectionTarget')))]);
 return el('div','advanced-flow-view',el('div','homey-flow-scroll',canvas),connections.length?card(t('cardConnections'),D('small',{},connections.length+' '+t('connectionCount')),table([t('connectionSource'),t('connectionPort'),t('connectionTarget')],rows)):notice('noRefs'));
}
async function inspectRevision(e,revision){
 const r=await api('flowView',{key:e.key,revision});
 const content=el('div','flow-inspector',el('div','flow-inspector-toolbar',tag(t(r.flow.type)),tag((r.cards||[]).length+' '+t(r.flow.type==='advanced'?'cards':'actions'))),card(t('flowCanvas'),r.flow.type==='advanced'?advancedFlowView(r):standardFlowView(r)),D('details',{class:'json-details'},D('summary',{},t('json')),D('pre',{},JSON.stringify(r.flow,null,2))));
 modal(e.name,content);
}
function flowDetail(e){const compare=e.versions.length>1?(()=>{const a=select(e.versions.map(v=>[v.id,time(v.at)]),e.versions[1].id),b=select(e.versions.map(v=>[v.id,time(v.at)]),e.versions[0].id);return card(t('compare'),el('div','toolbar',field('before',a),field('after',b),btn('compare',async()=>{const rows=await api('compare',{key:e.key,before:a.value,after:b.value});modal(t('changes'),...rows.filter(x=>x.status!=='unchanged').map(x=>el('div','card diff-'+x.status,el('div','row between',D('strong',{},x.label),tag(t(x.status))),el('div','split',el('div','',D('small',{},t('before')),D('pre',{},JSON.stringify(x.before,null,2))),el('div','',D('small',{},t('after')),D('pre',{},JSON.stringify(x.after,null,2)))))),rows.every(x=>x.status==='unchanged')?notice('unchanged'):null);},'')));})():card(t('compare'),notice('compareUnavailable','warn'));return el('div','stack',el('div','toolbar',btn('back',()=>{detail=null;draw();}),tag(t(e.type)),tag(e.deletedAt?t('deleted'):t(e.enabled?'enabled':'disabled'),'neutral'),el('span','muted',e.id)),el('div','grid',metric('versions',e.versions.length),metric('storage',fmt(e.storageBytes)),metric('latest',time(e.versions[0].at)),metric('folder',state.folderNames?.[e.folder]||e.folder||'—')),card(t('versions'),el('div','toolbar',btn('export',async()=>download(await api('exportArchive',{keys:[e.key]}))),e.deletedAt?btn('purge',async()=>{if(confirm(t('confirmPurge'))){await api('purge',{key:e.key,confirm:true});detail=null;await reload();}},'danger'):null),table([t('date'),t('source'),t('size'),t('favorite'),''],e.versions.map((v,i)=>[el('div','',time(v.at),i===0?el('div','',tag(t('latest'))):null),t(v.reason),el('div','',fmt(v.bytes),D('small',{},' / '+fmt(v.rawBytes)+' '+t('raw'))),D('button',{class:'small secondary',on:{click:()=>act(async()=>{await api('favorite',{key:e.key,revision:v.id,pinned:!v.pinned});await reload();})}},v.pinned?'★':'☆'),el('div','row',btn('viewRevision',()=>inspectRevision(e,v.id),'small secondary'),btn('download',async()=>download(await api('exportFlow',{key:e.key,revision:v.id})),'small secondary'),btn('restore',()=>restoreDialog({entry:e,revision:v.id}),'small'),btn('duplicate',()=>restoreDialog({entry:e,revision:v.id,duplicate:true}),'small secondary'))]))),compare,card(t('dependency'),btn('inspect',async()=>{const r=await api('dependencies',{key:e.key,revision:e.versions[0].id});modal(t('dependency'),refs(r.references),D('h3',{},t('inbound')),r.inbound?.length?table([t('name'),t('type'),'ID'],r.inbound.map(f=>[f.name,t(f.type),f.id])):D('p',{},t('noRefs')),D('small',{},r.unknownInventories.map(t).join(', ')));}))); }
function refs(items){if(!items?.length)return el('p','muted',t('noRefs'));return el('div','stack',items.some(r=>r.status==='unknown')?notice('unknownReferenceHelp','warn'):null,table([t('type'),'ID',t('state'),t('referencePath')],items.map(r=>[t(r.type),r.id,tag(t(r.status),r.status==='missing'?'error':r.status==='unknown'?'warn':''),D('code',{},r.path||'—')])));}
function showResult(r){const failed=!!r.blocked||!!r.results?.some(x=>!x.ok)||Object.values(r.destinations||{}).some(x=>x!=='ok');modal(t('result'),r.results?notice(failed?'partialRestore':'confirmNew',failed?'warn':''):null,r.results?.length?table([t('name'),t('state'),t('message')],r.results.map(x=>[x.name||x.source,tag(t(x.ok?'ok':'error'),x.ok?'':'error'),x.error||x.id||'—'])):D('pre',{},JSON.stringify(r,null,2)));toast(t(failed?'partialRestore':'success'),failed);}
async function restoreDialog(context){
 const archive=!!(context.file||context.backup),singleEntry=!!context.entry;
 const modes=archive?[['restoreAll',t('restoreAll')],['new',t('new')],['overwrite',t('overwrite')],['history',t('history')]]:context.bulk?[['restoreAll',t('restoreAll')],['new',t('new')],['overwrite',t('overwrite')]]:[['new',t('new')],['overwrite',t('overwrite')]];
 const defaultMode=archive||context.bulk?'restoreAll':context.entry&&!context.entry.deletedAt&&!context.duplicate?'overwrite':'new';
 const mode=select(modes,defaultMode),target=select([['',t('select')],...state.entries.filter(e=>!e.deletedAt).map(e=>[e.id,e.name+' ('+e.id+')'])],context.entry?.deletedAt?'':context.entry?.id||'');
 const name=D('input',{placeholder:t('optionalName'),maxlength:512}),mapping=D('textarea',{rows:3,placeholder:'{"old-id":"new-id"}'}),includeDeleted=check('includeDeleted'),partial=check('partialRestore'),confirmBox=check('confirm');
 const area=el('div','stack'),targetArea=el('div','stack',field('target',target),field('optionalName',name)),mappingArea=el('div','stack'),status=el('div','notice',t('working'));let checked=null,lastOptions=null,isSingle=singleEntry;
 const action=context.entry?'restorePreview':context.bulk?'bulkPreview':context.file?'importPreview':'backupPreview';
 const payload=context.entry?{key:context.entry.key,revision:context.revision}:context.bulk?{keys:context.keys}:context.file?{file:context.file}:context.backup;
 function readOptions(){
  const m=mapping.value.trim()?JSON.parse(mapping.value):{};
  if(!m||typeof m!=='object'||Array.isArray(m))throw Error(t('mapping'));
  return {mode:mode.value,includeDeleted:context.entry?.deletedAt?true:archive&&includeDeleted.input.checked,preserveUnknown:!!context.entry?.deletedAt,partialRestore:mode.value!=='history'&&partial.input.checked,mapping:m,...(isSingle&&mode.value==='overwrite'&&target.value?{targetId:target.value}:{}),...(isSingle&&name.value.trim()&&mode.value!=='history'?{name:name.value.trim()}:{})};
 }
 const submit=btn('restore',async()=>{
  if(!checked?.canApply||!confirmBox.input.checked||lastOptions!==JSON.stringify(readOptions()))throw Error(t('recheckRequired'));
  const opts={...readOptions(),confirm:true};
  const action=context.entry?'restore':context.bulk?'bulkRestore':context.file?'importApply':'backupRestore';
  const r=await api(action,{...payload,options:opts});
  if(r.blocked){checked=r.preflight;renderPreview(checked);submit.disabled=true;toast(t('preflightBlocked'),true);return;}
  await reload();showResult(r);
 },'');submit.disabled=true;
 function markStale(){checked=null;lastOptions=null;status.className='notice warn';status.textContent=t('recheckRequired');submit.disabled=true;confirmBox.input.checked=false;targetArea.hidden=!isSingle||mode.value!=='overwrite';}
 for(const input of [mode,target,name,mapping,includeDeleted.input,partial.input])input.addEventListener(input===name||input===mapping?'input':'change',markStale);
 confirmBox.input.addEventListener('change',()=>{submit.disabled=!checked?.canApply||!confirmBox.input.checked;});
 function chooseRef(sourceId,targetId){
  const current=readOptions().mapping;const next={...current};if(targetId)next[sourceId]=targetId;else delete next[sourceId];mapping.value=JSON.stringify(next,null,2);markStale();
 }
 function renderPreview(r){
  status.className='notice '+(r.canApply?'':'error');status.textContent=t(r.mode==='history'?'preflightHistory':r.canApply?'preflightPassed':'preflightBlocked');
  const current=readOptions().mapping;
  const chosen=Object.entries(current).map(([a,b])=>el('div','row between',D('span',{},a+' → '+b),btn('removeMapping',()=>chooseRef(a,''),'small secondary')));
  const suggestions=(r.mappings||[]).map(x=>{
   const list=x.type==='unclassified'?['devices','variables','folders','flows'].flatMap(k=>(r.targets?.[k]||[]).map(d=>({...d,kind:k}))):r.targets?.[x.type]||[];
   const chooser=select([['',t('select')],...list.map(d=>[d.id,d.name+' ('+d.id+')'+(d.driverId?' · '+d.driverId:'')])],'',v=>{if(v)chooseRef(x.id,v);});
   const suggested=list.find(d=>d.id===x.suggestion);
   return card((x.sourceName||x.id)+' · '+t(x.type),D('small',{},x.id+(x.sourceDriver?' · '+x.sourceDriver:'')),suggested?el('div','notice',t('mappingSuggestion')+': '+suggested.name):null,list.length?chooser:notice('noMapping','warn'));
  });
  mappingArea.replaceChildren(...[D('h3',{},t('mapMissing')),D('p',{},t('mappingHint')),chosen.length?card(t('existingMapping'),...chosen):null,...suggestions].filter(Boolean));
  const blocks=r.blockers||[];
  area.replaceChildren(el('div','stack',el('div','row',tag(t(r.deviceInventoryVerified?'deviceInventoryVerified':'deviceInventoryUnavailable'),r.deviceInventoryVerified?'':'error'),D('small',{},r.entries?.length+' '+t('flows')+(r.excludedDeleted?' · '+r.excludedDeleted+' '+t('excludedDeleted'):''))),
   blocks.length?card(t('preflightBlocked'),table([t('finding'),t('name'),'ID'],blocks.slice(0,500).map(b=>[t(b.code),r.entries?.find(e=>e.id===b.flowId)?.name||'—',b.id||b.target||'—'])),blocks.length>500?D('small',{},blocks.length+' '+t('finding')):null):null,
   ...r.entries.slice(0,100).map(e=>card(e.name+' · '+t(e.type),tag(t(e.operation==='overwrite'?'overwrite':e.operation==='new'?'new':'history')),e.partial?notice('partialRestoreHint','warn'):null,e.removedCards?.length?D('small',{},e.removedCards.length+' '+t('removedCards')+': '+e.removedCards.join(', ')):null,refs(e.references))),
   r.entries.length>100?D('small',{},r.entries.length+' '+t('flows')):null,
   r.unknownInventories?.length?D('small',{},t('unknown')+': '+r.unknownInventories.map(t).join(', ')):null));
  submit.disabled=!r.canApply||!confirmBox.input.checked;
 }
 async function recheck(){
  submit.disabled=true;confirmBox.input.checked=false;status.className='notice';status.textContent=t('working');
  let opts=readOptions(),r=await api(action,{...payload,options:opts});
  const oldSingle=isSingle;isSingle=!context.bulk&&r.entries?.length===1;
  if(isSingle){
   const f=r.entries[0],choices=(r.targets?.flows||[]).filter(e=>e.type===f.type),prev=target.value;
   target.replaceChildren(D('option',{value:''},t('select')),...choices.map(e=>D('option',{value:e.id},e.name+' ('+e.id+')')));
   target.value=choices.some(e=>e.id===prev)?prev:choices.some(e=>e.id===f.id)?f.id:'';
  }
  targetArea.hidden=!isSingle||mode.value!=='overwrite';
  const updated=readOptions();if(JSON.stringify(updated)!==JSON.stringify(opts)){opts=updated;r=await api(action,{...payload,options:opts});}
  checked=r;lastOptions=JSON.stringify(readOptions());renderPreview(r);
 }
 targetArea.hidden=!singleEntry||mode.value!=='overwrite';
 modal(t('migration'),notice('safety','warn'),notice('preflightNote'),D('small',{},t('verifyLimit')),field('mode',mode),targetArea,archive?includeDeleted.node:null,partial.node,partial.input.checked?notice('partialRestoreHint','warn'):D('small',{},t('partialRestoreHint')),field('mapping',mapping),mappingArea,el('div','toolbar',btn('preflight',recheck,'')),status,area,confirmBox.node,el('div','toolbar',submit,btn('cancel',()=>$('#dialog').close())));
 await recheck();
}
function analysisPage(optimization=false){
 const out=el('div','stack'),filter=select([['',t('all')],['error',t('error')],['warning',t('warning')],['suggestion',t('suggestion')]],optimization?'suggestion':''),q=D('input',{placeholder:t('search'),class:'grow'});let report=null;
 function render(){if(!report)return;const found=report.findings.filter(r=>(!filter.value||r.severity===filter.value)&&(r.name+' '+t(r.code)+' '+JSON.stringify(r.detail)).toLocaleLowerCase().includes(q.value.toLocaleLowerCase()));out.replaceChildren(el('div','stack',el('div','grid',metric('flows',report.flowCount),metric('errors',report.counts.error),metric('warnings',report.counts.warning),metric('suggestion',report.counts.suggestion)),D('small',{},t('analysisAt')+': '+time(report.at)),report.unknownInventories?.length?notice('verifyLimit','warn'):null,found.length?table([t('name'),t('level'),t('finding'),t('recommendation'),''],found.slice(0,1000).map(r=>[r.name,tag(t(r.severity),r.severity==='error'?'error':r.severity==='warning'?'warn':''),el('div','stack',D('strong',{},t(r.code)),D('small',{},Object.entries(r.detail||{}).map(([k,v])=>t(k)+': '+(Array.isArray(v)?v.join(', '):v)).join(' · '))),t('advice_'+r.suggestion),btn('openFlow',()=>{const f=state.entries.find(e=>e.key===r.key);if(f){detail=f;draw();}},'small secondary')])):notice('noFindings'),found.length>1000?D('small',{},found.length+' '+t('finding')):null));}
 filter.addEventListener('change',render);q.addEventListener('input',render);
 async function load(refresh){out.replaceChildren(D('p',{},t('working')));report=await api('analysis',{refresh});render();}
 load(false).catch(e=>out.replaceChildren(el('div','notice error',e.message||String(e))));
 return card(t(optimization?'optimization':'analysis'),notice('analysisNote'),optimization?notice('optNote','warn'):null,el('div','toolbar',q,filter,btn('runAnalysis',()=>load(true),'')),out);
}
function healthPage(){return analysisPage(false);}
function searchPage(){
 const q=D('input',{type:'search',placeholder:t('searchTerm'),class:'grow',maxlength:256}),history=check('includeHistory'),out=el('div','stack');
 async function search(){if(!q.value.trim())throw Error(t('searchTerm'));out.replaceChildren(D('p',{},t('working')));const r=await api('cardSearch',{query:q.value,includeHistory:history.input.checked});out.replaceChildren(el('div','stack',el('div','row',tag(r.total+' '+t('matches')),D('small',{},r.scanned+' '+t('scanned'))),r.truncated?notice('truncated','warn'):null,r.results.length?table([t('name'),t('card'),t('date'),''],r.results.map(x=>[el('div','',D('strong',{},x.name),D('small',{},t(x.type)+' · '+x.flowId)),el('div','stack',D('strong',{},x.label),D('small',{},x.cardKey+(x.related?.length?' · '+x.related.join(', '):''))),time(x.at),el('div','row',btn('show',()=>modal(x.name+' · '+x.label,D('pre',{},JSON.stringify(x.card,null,2))),'small secondary'),btn('openFlow',()=>{const f=state.entries.find(e=>e.key===x.key);if(f){detail=f;draw();}},'small'))])):notice('empty')));}
 q.addEventListener('keydown',e=>{if(e.key==='Enter')act(search);});return card(t('cardSearch'),notice('searchCardHint'),el('div','toolbar',q,btn('searchNow',search,'')),history.node,out);
}
function migrationPage(){
 const input=D('input',{type:'file',accept:'.json,.zip,application/json,application/zip'});
 return el('div','stack',card(t('migration'),notice('migrationNote'),notice('verifyLimit','warn'),btn('fullBackup',async()=>download(await api('exportFull')),'')),card(t('import'),field('importFile',input),btn('preview',async()=>restoreDialog({file:await fileBase64(input.files[0])}),'')));
}
function fileBase64(file){return new Promise((resolve,reject)=>{if(!file)return reject(Error(t('fileRequired')));if(file.size>50*1024*1024)return reject(Error(t('fileLimit')));const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=()=>reject(r.error);r.readAsDataURL(file);});}
function backupPage(){
 const input=D('input',{type:'file',accept:'.json,.zip,application/json,application/zip'});
 const rows=state.backups.map(b=>{
  const destinations=Object.entries(b.destinations);
  const buttons=destinations.filter(([,v])=>v==='ok').map(([location])=>el('div','row',
   btn('download',async()=>download(await api('backupDownload',{name:b.name,location})),'small secondary'),
   btn('restore',async()=>{const backup={name:b.name,location};await restoreDialog({backup});},'small'),
   D('small',{},t(location))));
  return [time(b.at),fmt(b.archiveBytes||b.bytes),el('div','stack',...destinations.map(([k,v])=>el('div','row',tag(t(k),v==='ok'?'':'warn'),t(v)))),el('div','stack',...buttons)];
 });
 return el('div','stack',
  card(t('fullBackup'),notice('fullBackupNote'),btn('fullBackup',async()=>download(await api('exportFull')),'')),card(t('backups'),notice('importNote'),el('div','toolbar',
   btn('manualBackup',async()=>{const r=await api('backup');await reload();showResult(r);},''),
   btn('exportZip',async()=>download(await api('exportArchive'))),
   btn('exportJson',async()=>download(await api('exportArchive',{format:'json'}))))),
  card(t('import'),field('importFile',input),btn('preview',async()=>{const file=await fileBase64(input.files[0]);await restoreDialog({file});},'')),
  card(t('lastBackup'),rows.length?table([t('date'),t('size'),t('destination'),''],rows):el('div','empty',t('noBackups'))));
}
function logRows(rows){return rows.length?table([t('at'),t('source'),t('level'),t('message')],rows.map(r=>[time(r.at),t(r.event),tag(t(r.level),r.level==='error'?'error':r.level==='warning'?'warn':''),r.message])):el('div','empty','—');}
function logPage(){return card(t('log'),logRows(state.log));}
function settingsPage(){const s=state.settings,fields={};function number(k,min,max){const x=D('input',{type:'number',min,max,step:1,value:s[k]});fields[k]=()=>Number(x.value);return field(k,x);}function text(k,opts={}){const x=D('input',{type:opts.type||'text',value:opts.value??s[k]??'',autocomplete:opts.autocomplete||'off',maxlength:opts.max||2048});fields[k]=()=>x.value;return field(k,x,opts.hint);}function toggle(k){const c=check(k,s[k]);fields[k]=()=>c.input.checked;return c.node;}function choice(k,options){const x=select(options,s[k]);fields[k]=()=>x.value;return field(k,x);}
 function destination(k){const d=s[k],en=check('destinationEnabled',d.enabled),allow=check('allowHttp',d.allowHttp),clear=check('clearPassword'),u=D('input',{type:'url',value:d.url}),user=D('input',{value:d.username}),pw=D('input',{type:'password',autocomplete:'new-password'}),folders=select([['',t('select')]],''),folderStatus=D('small',{}),folderField=field('folderUrl',folders);folders.hidden=true;folderField.hidden=true;folders.addEventListener('change',()=>{if(folders.value)u.value=folders.value;});fields[k]=()=>({enabled:en.input.checked,url:u.value,username:user.value,password:pw.value,allowHttp:allow.input.checked,clearPassword:clear.input.checked});return card(t(k),el('div','form-grid',en.node,allow.node,field('url',u),field('username',user),field('password',pw,'keepSecret'),clear.node),folderField,btn('browseFolders',async()=>{const result=await api('webdavFolders',{location:k,destination:{url:u.value,username:user.value,password:pw.value,allowHttp:allow.input.checked}});folders.replaceChildren(D('option',{value:''},t('select')),...result.map(x=>D('option',{value:x.url},x.name||x.url)));folders.hidden=false;folderField.hidden=false;folders.value=result.some(x=>x.url===u.value)?u.value:'';folderStatus.textContent=result.length+' '+t('foldersFound');},'secondary'),folderStatus);}
 const web=card(t('webStatus'),notice('webWarning','warn'),el('div','form-grid',toggle('webEnabled'),number('port',1024,65535),choice('auth',[['password',t('passwordMode')],['lan',t('lanMode')]]),text('username',{max:64}),text('password',{type:'password',value:'',hint:'keepSecret',autocomplete:'new-password',max:256}),choice('language',languageOptions)),D('p',{},state.web.listening?tag(t('running')):tag(t('stopped'),'warn')),state.web.error?el('div','notice error',state.web.error):null);
 const version=card(t('versionSettings'),el('div','form-grid',number('maxVersions',0,10000),number('maxMiB',0,512),number('trashDays',0,3650),number('pollSeconds',15,3600),toggle('notifications'),toggle('autoAnalysis'),number('analysisIntervalMinutes',5,1440)),D('small',{},t('retentionNote')));
 const backup=card(t('backups'),el('div','form-grid',toggle('backupEnabled'),toggle('localBackup'),choice('backupSchedule',[['interval',t('interval')],['daily',t('daily')],['weekly',t('weekly')]]),number('backupIntervalHours',1,720),text('backupTime',{type:'time'}),number('backupWeekday',0,6),text('backupTimezone'),number('backupKeep',1,100),number('backupMaxMiB',1,1024)));
 return el('div','stack',web,version,backup,el('div','grid two',destination('nas'),destination('webdav')),btn('save',async()=>{const settings=Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,f()]));const changedPort=settings.port!==s.port||!settings.webEnabled;const result=await api('configure',{settings});locale=settings.language;toast(t('saved'));if(native||!changedPort)await reload();else modal(t('saved'),D('p',{},t('port')+': '+result.web.port),...result.web.addresses.map(ip=>D('a',{href:'http://'+ip+':'+result.web.port,target:'_blank',rel:'noopener noreferrer'},'http://'+ip+':'+result.web.port)));},''));}
async function initialize(){try{state=await api('overview');locale=languages.includes(state.settings.language)?state.settings.language:'nl';draw();}catch(e){toast(e.message,true);$('#content').replaceChildren(btn('refresh',initialize));}}
$('#lang').addEventListener('change',e=>{locale=e.target.value;draw();});$('#refresh').addEventListener('click',()=>act(()=>reload()));$('#dialog').addEventListener('click',e=>{if(e.target===$('#dialog'))$('#dialog').close();});
window.__startFlowManager=function(Homey){if(native)return;native=Homey;initialize();};
if(document.documentElement.dataset.native==='1'){if(window.__flowManagerHomey)window.__startFlowManager(window.__flowManagerHomey);}else initialize();
