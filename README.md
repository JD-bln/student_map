# Schüler:innen-Karte (lokal, DSGVO-freundlich)

Eine kleine lokale Web-App, mit der du eine CSV-Liste von Schüler:innen laden und als Punkte auf einer Karte anzeigen kannst.

## Datenschutz / DSGVO

- CSV-Daten werden nur im lokalen Browser verarbeitet.
- Es gibt keinen App-Server, der Daten empfängt.
- Für Adressauflösung (Geocoding) ist ein **lokaler Geocoder** vorgesehen (z. B. Nominatim auf `localhost`).
- Für strikten Datenschutz kann die Karte mit einem **lokalen Tile-Server** betrieben werden.
- Hinweis: Die Leaflet-Bibliothek wird in dieser Demo über CDN geladen. Für vollständig abgeschottete Umgebungen solltest du Leaflet lokal einbinden.

## Start

```bash
python3 -m http.server 8081
```

Dann im Browser öffnen: `http://localhost:8081`

## CSV-Format

Unterstützte Spalten:

- `name`
- Adresse entweder als
  - `adresse`
  - oder `strasse`, `hausnummer`, `plz`, `ort`
- Optional direkt statt Geocoding: `lat`, `lon`

Beispiel:

```csv
name;strasse;hausnummer;plz;ort
Max Mustermann;Musterweg;12;10115;Berlin
```

Wenn `lat` und `lon` vorhanden sind, werden diese direkt verwendet und kein Geocoder benötigt.

## Bedienung

1. CSV auswählen.
2. Optional Geocoder-URL eintragen (`http://localhost:8080/search`).
3. Optional Tile-URL eintragen (`http://localhost:8090/tile/{z}/{x}/{y}.png`).
4. Auf **Datenpunkte anzeigen** klicken.

## Download / Verteilung

Der komplette Ordner kann als ZIP verteilt und auf Windows, macOS, Linux lokal im Browser genutzt werden.
