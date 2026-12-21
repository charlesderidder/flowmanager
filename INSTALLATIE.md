# Installatie – Flow Manager 1.1.1

## 1. Vereisten

- Homey Pro of Homey Self-Hosted Server met een actuele firmware (manifest >= 12.9.0, vanwege Node.js 22).
- Node.js 22 of 24 LTS en npm op je Windows 11-laptop.
- De officiële Homey CLI: [Homey Apps SDK](https://apps.developer.homey.app/).
- De app is een onafhankelijke community-app; eerst testen, niet direct productief publiceren.

Pak de ZIP uit en open PowerShell in de map Flow-Manager (waar app.json staat).

```powershell
npm ci
npm install -g homey@latest
homey login
homey select
npm run check
npm test
homey app validate
homey app run
```

Selecteer jouw Homey. Test tijdens `homey app run` eerst een afzonderlijke testflow. Stop de ontwikkelrun en installeer daarna blijvend:
```powershell
homey app install
```

## 2. Openen en webserver

Homey → Apps → Flow Manager → Instellingen. Dit popupvenster is uitsluitend de veilige bootstrap en opener van de webserver.
Stel de webserver bij eerste gebruik hier in:
- Kies poort 8088 (of een andere vrije poort).
- Kies gebruikersnaam en wachtwoord (minimaal 12 tekens) of expliciet LAN zonder login.
- Klik `Webserver starten`.
- Klik `Webdashboard openen` of open `http://<LAN-IP-van-Homey>:8088`. Gebruik voor SHS het LAN-IP van de LXC / VM / host. Geen aanhalingstekens of hoekhaken invullen.
- Alle Flow Manager-instellingen en beheerfuncties bevinden zich daarna in het webdashboard, inclusief verdere configuratie van de webserver.
- Geen toegang? Controleer de actieve status, poortconflict en lokale firewall. Als SHS in Docker bridge mode draait, moet de gekozen app-poort naar de host beschikbaar zijn; met host networking is dat meestal eenvoudiger. Wijzig de SHS containerconfig alleen als de bestaande Homey-installatie dat ondersteunt. Native Homey-instellingen blijven beschikbaar.
- Geen portforwarding, WAN of onbeveiligde externe toegang. HTTP Basic is niet versleuteld over HTTP; gebruik een vertrouwd gescheiden LAN. Een lokale reverse proxy kan TLS bieden, maar de app accepteert standaard alleen LAN-IP-hostheaders; configureer de upstream Host-header op het Homey LAN-IP. Gebruik bij voorkeur de Homey-authenticated dashboard voor externe toegang via Homey.
- LAN zonder login is optioneel en geeft alle bereikbare vertrouwde LAN-clients toegang tot Flow Manager inclusief wijzigingen.

## 3. Synology DS718+ en externe WebDAV

Installeer op DSM het pakket WebDAV Server. Schakel HTTPS in (gebruik bijvoorbeeld de ingestelde HTTPS-poort; 5006 is de gebruikelijke standaard). Maak een afzonderlijke gedeelde map of submap voor Flow Manager plus een afzonderlijke user met uitsluitend lees/schrijfrechten op die map.
Ga in Flow Manager naar Instellingen → NAS (WebDAV):
- URL: `https://<NAS-IP-of-certificaatnaam>:5006/<gedeeldemap>/`
- Geef de gebruikersnaam en het wachtwoord op. Het pad moet al bestaan.
- Zorg voor een geldig certificaat en bereikbaarheid vanaf jouw Homey / LXC. Bij een certificaatfout: gebruik de naam uit het certificaat of een vertrouwde CA. Schakel TLS-verificatie niet uit.
- Klik `Verbinden en mappen laden` om via WebDAV de beschikbare submappen te bekijken en selecteer de gewenste schrijfmap.
- Voor een externe WebDAV-server is een tweede onafhankelijke bestemming beschikbaar.
- Lokale en externe back-ups kunnen tegelijk actief zijn. Stel een interval in uren of een dagelijkse/wekelijkse planning met tijdzone in en klik Nu back-up maken om alle bestemmingen te testen. Het resultaat wordt per bestemming weergegeven. Lokale back-ups worden automatisch beperkt; configureer remote lifecycle- of retentionbeleid zelf. Remote kopieën worden niet automatisch verwijderd.
- De app verstuurt draagbare, niet met een wachtwoord versleutelde ZIP-bestanden via HTTPS. Bescherm de opslag en toegangsgegevens op je NAS. Gebruik geen HTTP tenzij het netwerk bewust vertrouwd en gescheiden is.

## 4. Analyse, zoeken, back-up en migreren

- Gezondheidscontrole: bekijk de structurele foutanalyse; stel de automatische analysefrequentie in onder Instellingen. Dit is geen volledige registratie van fouten tijdens de uitvoering van een Flow.
- Optimalisatie: bekijk voorstellen voor dubbele kaarten/flows, cyclische verwijzingen en onbereikbare kaarten. Flow Manager past deze voorstellen niet automatisch toe.
- Flowkaarten zoeken: zoek op kaart, argument, ID of bekende apparaatnaam; desgewenst ook in oudere versies.
- Maak via Back-ups een ZIP van alle actuele Standard en Advanced Flows. De gewone geplande of handmatige archiefback-up bevat bovendien alle historie en verwijderde flows.
- Open Migratie → Importeren, selecteer een JSON of ZIP en klik Voorbeeld en controle. Kies alle herstellen, nieuwe flows, overschrijven of alleen historie importeren.
- Ontbrekende apparaten moeten bij voorkeur eerst in Homey worden toegevoegd. Koppel oude apparaat-ID's aan bestaande doelapparaten en herhaal de controle. Zonder expliciet gedeeltelijk herstel blokkeert Flow Manager een import met ontbrekende of onbekende herkende verwijzingen.
- Bevestig het herstel pas als de controle slaagt. Onbekende verwijzingen die alleen in scripts of vrije tekst van apps zijn verstopt kunnen niet gegarandeerd worden gedetecteerd. Controleer deze handmatig. Installeer benodigde apps en maak benodigde variabelen en mappen aan.
- Als apparaten niet meer bestaan, kun je bij Herstellen expliciet `Ontbrekende apparaatkaarten verwijderen bij herstel` kiezen. De overige Flow blijft uitgeschakeld en alle overgeslagen kaarten worden vóór bevestiging getoond. Controleer en test de gereconstrueerde Flow altijd voordat je haar inschakelt.
- Alle herstellen overschrijft passende bestaande IDs en maakt ontbrekende flows aan, zonder andere doelflows te verwijderen. Herkende onderlinge verwijzingen worden bijgewerkt zodra Homey nieuwe IDs toewijst. Cyclusproblemen worden vooraf geblokkeerd.
- Nieuwe en herstelde flows blijven uit. Overschrijven bewaart eerst de actuele versie als favoriet. Verwijderde flows worden standaard overgeslagen bij volledige archiefrestore; kies expliciet om ze mee te nemen.
- Bij een netwerk/API-fout kan een deel al hersteld zijn; controleer de resultaten en Homey vóór een nieuwe poging. Controleer en test alle kaarten voor je de flows inschakelt.
- Grotere archieven dan 50 MiB ongecomprimeerd worden geweigerd. Exporteer in dat geval selecties. App uninstall kan de appdata wissen. Exporteer eerst een volledig historiearchief.

## 5. App Store voorbereiding

Het manifest, SDK 3, iconen, NL/EN/DE/FR, changelog, README, GitHub CI/issue templates en GPL-3.0 licentie zijn aanwezig. Maak een eigen GitHub-repository (bijv. flow-manager), publiceer de broncode, voeg de echte `source`, `bugs.url` en supportgegevens toe aan .homeycompose/app.json, en laat Homey CLI het app.json genereren. Draai `homey app validate`, test op beide platforms en lever in via `homey app publish` pas nadat de App Store-eisen en nieuwe permissions zijn gecontroleerd. De app is niet gepubliceerd en de originele app blijft apart werken.

Draai ook `npm audit` en `npm outdated --all`. Een actuele officiële SDK garandeert niet dat al zijn indirecte modules up-to-date zijn. De lockfile en overrides pinnen compatibele beveiligingsfixes voor zowel runtime- als ontwikkelafhankelijkheden. Zie SECURITY.md voor de lokale vervanging van de kwetsbare URL-parser. Laat de map vendor en de lockfile intact; deze zijn nodig bij npm ci.
npm install -g homey@latest.
