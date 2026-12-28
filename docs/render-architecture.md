# Render-Pipeline und Erweiterungsvertrag

Stand: 18.09.2026. Die Welt bleibt in Chunk/Core und in den Editor-Befehlen autoritativ. Render-Artefakte sind verwerfbare, versionierte Ableitungen. Ein Cache-Löschen darf keine Projektänderung auslösen.

### Durchgängige Flussflächen und Brückenplatzhalter

`river-corridor.v2` berechnet geglättete Breitenprofile und Straßen-/Flusskreuzungen
im Chunk-Service vor dem Kachel-Clipping. Der bestehende kooperative Overlay-Aufbau
übernimmt Dreiecke mit zugeordneten Achsen-Höhenproben sowie rechteckige Decks mit
stabilen IDs. Runde Segmentabschlüsse entfallen. Wiederholte Decks werden dedupliziert;
fehlende Uferproben, Geländebearbeitung, überholte Jobs und Freigabe nutzen dieselbe
Abhängigkeitsverwaltung wie bisher. Es gibt keine neue RAF-Schleife oder Workerinstanz.
Der transitive Compiler bleibt unverändert bei v8; der vollständige Check prüft den Lock.

Die Deckhöhe liegt über beiden Ufern und dem abgeleiteten Wasserstand. Brückendecks
besitzen keine Kollisions- oder Befehlsautorität. Fehlende Straßenattribute werden
als Schätzung gekennzeichnet; eine Linienkreuzung ist kein Nachweis einer vermessenen
Brücke. Die normale OSM-Straßendarstellung bleibt sichtbar.

Gleicher realer 264-Chunk-Ausschnitt, Kamera und Qualität, RTX 3070 bei 700×500,
je 15 Sekunden: vorher 189.029 Dreiecke / 1.065 Drawcalls, nachher 188.625 / 1.066
einschließlich zweier Decks. Beide Ansichten liegen bei ungefähr 75 FPS, p95 13,4 ms
und p99 13,5 ms. Das ist keine FPS-Steigerung oder vollständige Stadt-Abnahme.
Messbedingungen stehen in [river-bridge-verification.json](river-bridge-verification.json).

### Gelände und Gewässer (18.09.2026)

Rendercompiler v8 übernimmt gemeinsame DGM-Normalen und entfernt verdeckte
Innenflächen geschnittener Geländezellen im vorhandenen Chunk-Worker. Die exakten
geschlossenen Zellkörper für Auswahl und Kollision bleiben erhalten. Das erhöhte
Compilerformat und der geprüfte Compiler-Lock verhindern alte Renderartefakte.

Die 3D-Ansicht bezieht das Kartendesign wie CAD über die OpenLayer-Texturbrücke.
Ohne Geländedaten zeichnet das vorhandene Overlay höchstens 5 × 5 sichtbare
Kacheln auf der Bodenebene. Ein gültiges Erdgitter hat Vorrang vor der lokalen
WGS84-Näherung am Projektstandort. Die Kacheln teilen sich die vier laufenden
Anfragen und den bisherigen Texturspeicher mit dem Gelände. Bei dessen
Installation entfernt das Overlay die Ebene. Bei nicht erreichbarer Brücke dient
Standard-OSM als Ersatz.
Gewässer ergänzen den bestehenden kooperativen Geodaten-Aufbau: Wasserbänder aus
klassifizierten Flussachsen, vom Chunk-Service triangulierte Wasserpolygone mit
Innenringen, Quellenangaben sowie Freigabe/Invalidierung durch denselben Besitzer.
Es gibt dafür keine neue Animationsschleife oder Workerinstanz. Flurstücksquerschnitte
liefern bei fehlenden Breitenattributen eine gekennzeichnete Schätzung; sonst greift
ein sechs Meter breites Referenzband. Wasserspiegel sind Geländeableitungen.

Der geprüfte 50-Chunk-Ausschnitt hat 23.974 statt 99.507 Dreiecke. Beide stationären
Ansichten erreichen auf der RTX 3070 bei 700×500 Pixeln ungefähr 75 FPS (p95 13,4 ms,
p99 13,5 ms). Das belegt keinen FPS-Beschleunigungsfaktor und ersetzt keinen
vollständigen Stadt-/Kalt-/Warmfahrtvergleich. Die normale Projektansicht liefert
im verfügbaren Browser 403 `demo_mode_not_allowed`. Messbedingungen und Grenzen
stehen in [terrain-water-verification.json](terrain-water-verification.json).
Den Backend-Datenweg und die fachlichen Grenzen beschreibt
[TERRAIN_AND_WATER.md](../../vectoplan-chunk/docs/TERRAIN_AND_WATER.md).

### Gemeinsame CAD-Projektansicht (13.12.2026)

Die Projekt-App bindet die Core-ID an die signierte Editor-Sitzung und übergibt die
CAD-Berechtigung im URL-Fragment. WorldEdit-Befehle brauchen eine zur Welt passende
Sitzung mit Schreib- und Befehlsrecht sowie ein Schreibticket. Der Editor wendet den
Befehl auf die angegebene Revision an. CAD prüft das Ticket vor dem Zugriff auf Core.
Bei abweichender Revision antwortet die Schnittstelle mit HTTP 409.
Demo und öffentlicher Viewer erhalten diesen Zugriff nicht.

`cad_project_scene.ts` liest ausschließlich die Entwurfskörper aus dem CAD-Stand.
Die vorhandene Chunk-Pipeline rendert weiterhin Wände und Treppen. Die zusätzliche
Gruppe nutzt die bestehende Three.js-Instanz und den vorhandenen Renderzyklus.
WorldEdit ermittelt den Treffer per Raycaster. Die Spielerphysik prüft die Dreiecke
der räumlich relevanten Körper. Ein Versionswechsel ersetzt gleichzeitig Geometrie
und Kollisionsabfrage. Die Projekt-App meldet gespeicherte Änderungen an die Gegenseite.
Pro sichtbarem Arbeitsbereich läuft höchstens eine Abfrage. Bei aktivem Fenster
folgt die nächste acht Sekunden nach Abschluss. Bei unveränderter Version liefert
der Proxy HTTP 304. Die Geometrievorbereitung gibt zwischen Körpern nach sechs
Millisekunden an den Browser zurück. Ein einzelner Körper kann länger dauern.
Beim Verbergen wird die laufende Arbeit abgebrochen, beim Versionswechsel wird die alte
Gruppe nach vollständigem Aufbau freigegeben. Das Ende der Sitzung beendet den Timer
und gibt Geometrien, PV-Instanzen und Materialien frei.

Die gemeinsamen Profile und Netzoperationen werden mit dem Skript
`vectoplan-cad/tools/sync_project_scene.py` aus den CAD-Quellen veröffentlicht.
Der bestehende Chunk-Compiler bleibt unverändert. Browserprüfungen der Geometrie
und der Projektwechsel ersetzen keine vergleichbare Messung auf der Ziel-GPU.

### Bestätigte Fassaden am CAD-Projekt (24.12.2026)

Der vorhandene Projektzyklus baut das aktive System aus dem gespeicherten
Quartiersstand auf. Eine offene Tragwerksvariante mit passender Gebäudezuordnung
ist Voraussetzung. Jeder Bauabschnitt nutzt dasselbe Abbruchsignal wie die
CAD-Körper. Nach jeweils 64 Feldern prüft die Darstellung das Zeitbudget von
sechs Millisekunden. Das Erzeugen der finalen Puffer kann länger dauern.
Die beiden direkten Mesh-Kinder für opake Teile und Glas werden mit der
Projektgruppe freigegeben. Sie fließen in die Kollisionsprüfung ein.
Die Feldbearbeitung erfolgt im Fassadenvergleich, die Körperauswahl bleibt
beim Tragwerk. Der Chunk-Compiler bleibt unverändert.

Beim [lokalen Vergleich mit 196 CAD-Körpern](../../vectoplan-automatic-plan/docs/facade/05_4.md)
stieg die Zahl der Zeichenaufrufe von 207 auf 209. Nach A → B → A blieben
209 Geometrien belegt. Gemessen wurde im isolierten Projektaufbau mit
SwiftShader bei 1.000 × 700 Pixeln. Ein vergleichbarer Lauf mit Weltstreaming
und dedizierter GPU steht aus.

### CAD-Geometrie und Keller (18.09.2026)

Compiler v7 übernimmt die exakten CAD-Footprints in den bestehenden Workerpfad.
Die belegten Rasterzellen bleiben Speicher-/Abfrageabdeckung; ihre groben Flächen
werden durch den semantischen Körper ersetzt. Explizite `voxel-only`-Objekte
bleiben beim Blockrenderer. Ältere CAD-Objekte verwenden `metadata.heightMm`,
weil ihr Footprint die Höhe noch auf ganze Rasterzellen gerundet hat. Gespeicherte
Höhenlagen werden dabei nicht verändert; Keller dürfen vom Gelände verdeckt sein.

Wiederholte Footprint-Referenzen laden ihren primären Chunk über den bestehenden
Streamingpfad nach, auch unter Gelände oder außerhalb des horizontalen Kreises.
Der Körper wird nur dort kompiliert. Es gibt keine neue Schleife, keinen neuen
Worker und keine Änderung an den Budgets. Regressionen prüfen CAD-Filter,
exakte gedrehte Kellergeometrie, binären Transport, unveränderte Modelldaten,
einmalige Darstellung und erneutes Laden nach Verdrängung. Die bestehenden
Compiler-/Budgettests decken konkurrierende Jobs, veraltete Ergebnisse und
Freigabe weiterhin ab. Ein vergleichbarer GPU-/FPS-Messlauf am Benutzerprojekt
steht für diese Korrektur nicht zur Verfügung; CPU-Tests sind kein FPS-Nachweis.

## Datenfluss

```mermaid
flowchart LR
  W[Chunk-Snapshot und semantische Objekte] --> D[Änderungsjournal und Abhängigkeiten]
  D --> Q[Begrenzte Bauwarteschlange]
  Q --> C[Gemeinsamer Geometriecompiler]
  C --> E[Exakte Geometrie und Auswahlzuordnung]
  C --> L[Material-Batches und Detailstufen]
  E --> P[Räumlicher Auswahlindex]
  L --> V[Kameraabhängige Darstellung]
  C <--> K[Versionierter Speicher- und Dateicache]
```

- `scene/chunk_geometry.ts` enthält die gemeinsam verwendeten Geometrieregeln, ohne Szenenlebenszyklus und Schreibbefehle.
- `render/chunk_render_compiler.ts` berechnet Voxeloberflächen, Dachabschlüsse, Gelände, semantische Konstruktionen und parametrisierte Objekte im Worker. Dieselbe Implementierung wird für den Node-Prozess des Servers gebündelt.
- `render/render_artifact.ts` transportiert Attribute, Indizes, Bounds, Materialien, Instanzen und Bearbeitungszuordnungen binär. Wiederholte Objektmetadaten werden einmal übertragen; gemeinsame Referenzen bleiben erhalten. Änderungen am Format oder an Geometrieregeln erfordern eine neue `RENDER_COMPILER_VERSION` (aktuell v7).
- `render/render_lod_compiler.ts` bündelt kompatible undurchsichtige Oberflächen innerhalb einer Kachel und erzeugt vereinfachte Stufen mit gesperrten Randkanten. Transparenz, Instanzen, besondere Attribute und unbekannte Materialtypen bleiben exakt. Visuelle Proxys werden nicht für Befehle, Mengen oder Konstruktionstreffer verwendet.
- `render/world_presentation.ts` wählt über projizierten Bildschirmfehler, Abstand und Hysterese. Die Bearbeitungsnähe bleibt exakt. Außerhalb des Sichtfelds liegende Darstellungen werden aus dem Szenengraphen genommen; kalte Daten können weichen und bei einer Kameradrehung erneut angefordert werden.
- `scene/query_scene.ts` trennt exakte Szenenabfragen von der angezeigten Geometrie. Dach-, Gebäude-, Auswahl- und Maßwerkzeuge verwenden diese Schnittstelle. Mehrere unabhängige Bearbeitungsgründe schützen ein Objekt vor Vereinfachung, bis alle Werkzeuge ihre Freigabe melden.
- `render/material_presentation.ts` überträgt eine einheitliche Gebäudehervorhebung auf die Detailstufen. Eine reine Farbmarkierung verlangt dadurch nicht mehr die volle Stadtgeometrie. Gemischte Markierungen innerhalb eines Batches und echte Geometrie-/Ausblendoperationen behalten die exakte Darstellung. Markierte Kacheln nehmen bis zur Wiederherstellung ihrer Materialien nicht an zusätzlichen Regionen-Batches teil.
- `world_edit/systems/line_brush/planning_area_cache.ts` bereitet importierte Gebäude einzeln über einen Worker auf. Neue Dächer invalidieren nur das betroffene Gebäude. Unveränderte Konturen, Geschossprofile und Dachzuordnungen werden wiederverwendet; überholte Ergebnisse werden verworfen. Noch nicht aktuelle Gebäude werden erst nach Fertigstellung für die Konturbearbeitung angeboten.
- `render/world_aggregates.ts` fasst stabile entfernte Kacheln in 4×4×4 Regionen zusammen. Ein eigener Worker bündelt höchstens 16 Kacheln und 4 MiB Geometrie je Auftrag. Die bisherigen Darstellungen bleiben bis zur fertigen Übergabe vorhanden; geänderte Mitgliedschaft fällt sofort auf fertige Einzelkacheln zurück.
- `render/static_world_group.ts` hält die logischen und gespiegelten Weltmatrizen unveränderter Compiler-Geometrie. Kamera-Rendering muss diese Matrizen nicht mehr für jedes Mesh erneut multiplizieren. Explizite Transformations- und Mitgliedschaftsänderungen invalidieren sie.
- `scene/mesh_bounds_index.ts` grenzt exakte Strahlprüfungen über räumliche Bäume ein. Der Szenenindex hält Zellen und Bäume je unveränderter Kachel; beim Ersetzen einer Kachel werden die Zellen anderer Kacheln nicht erneut eingelesen. Gemeinsame Zelladressen haben gezählte Besitzer.
- `runtime/world/chunk_change_journal.ts`, `scene/render_dependencies.ts` und `scene/lod2_roof_index.ts` aktualisieren geänderte Kacheln, gemeinsame Ränder und die alten/neuen Einflussbereiche von Dächern.
- Ladefortschritt wird über 50 ms gebündelt und ohne Inhalts-/Sichtbarkeitsänderung übersprungen. Der initiale Lader besitzt seinen Kamerabereich exklusiv; ein parallel startender Wiederholungsversuch darf keinen zweiten vollständigen Ladevorgang für denselben Bereich auslösen. Zusammenfassungen ganzer Pakete kopieren den Zustand einmal je Paket.
- Die versteckte Projektkarte bereitet unveränderte Chunk-Oberflächen nur einmal auf und verteilt die Vorbereitung über kurze Hintergrundaufrufe. Ihre vollständige Kartenansicht wird erst beim Öffnen zusammengesetzt.
- Gelände- und Flurstückslinien werden aus einem konsistenten Chunk-Snapshot kooperativ vorbereitet. Die bisherigen Linien bleiben währenddessen sichtbar. Eine zwischenzeitliche Modelländerung oder das Schließen des Editors verwirft die überholte Vorbereitung vor der Übergabe. `geodata-overlay:sync` misst dabei die verstrichene Zeit einschließlich Unterbrechungen, nicht durchgehend belegte CPU-Zeit.
- Kameraabhängige Detailwechsel und Regionen-Batches teilen ein Aufnahmebudget für sichtbare Geometrie. Nahe Kacheln kommen zuerst; fertige Darstellungen bleiben bis zum Wechsel sichtbar. Echte Bearbeitungen umgehen dieses Qualitätsbudget. Regionen-Batches behalten die noch benötigten Einzelkachel-Buffer für den sofortigen Rückfall; ihre Freigabe erfolgt weiterhin bei Detailwechsel, Ausblenden oder Verdrängung der Kachel.
- Ausgelagerte unsichtbare Render-Kacheln bleiben ausgelagert, bis sie für Sichtbarkeit, Bearbeitungsnähe oder Modellabhängigkeiten wieder benötigt werden. Reine Fortschrittsmeldungen dürfen keine Schleife aus Aufbau und sofortigem Auslagern auslösen.

## Betriebsgrenzen

Die gemeinsamen Einstellungen stehen in `render/render_budget.ts`:

| Bereich | Standard | Verhalten |
|---|---:|---|
| Zielbildzeit | 16,67 ms | Anhaltender Druck erhöht die zulässige Detailabweichung mit Hysterese. Keine FPS-Garantie. |
| Kooperative Hauptthread-Arbeit | 2 ms | Checkpoints geben an den Browser ab; einzelne nicht unterteilte Operationen können länger dauern. |
| Installation | 1 MiB pro Zeitfenster | Installation mehrerer Artefakte wird verteilt. Einzelne größere Artefakte werden zugelassen und gezählt. |
| Sichtbare Detailwechsel | 4 MiB / höchstens 8 Übergänge je Bild | Gemeinsames Budget für Kacheln und Regionen-Batches. Große Einzelrepräsentationen und exakte Bearbeitungen dürfen überschreiten und werden gezählt. |
| Residenter Geometrie-Artefaktspeicher | 256 MiB | Kalte unsichtbare Kacheln werden entfernt. Sichtbare und geschützte Kacheln haben Vorrang; Überbelegung wird gemeldet. |
| Kachelübergreifende Ferndarstellungen | 32 MiB | Aktuell benötigte Regionen werden gehalten; überzählige Regionen verwenden fertige Einzelkacheln. Freigabe bei geänderter Mitgliedschaft schafft Platz für zurückgestellte Regionen. |
| Abgeleitete Planungsgebäude | 64 MiB Meldeschwelle | Nur aktuell benötigte Revisionen bleiben erhalten. Weiter benötigte Gebäude werden bei Überbelegung nicht zyklisch entfernt und erneut berechnet. |
| Worker-Artefaktcache | 96 MiB | Harte LRU-Grenze nach Bytes. |
| IndexedDB-Artefaktcache | 256 MiB | Ältere Einträge werden beim Schreiben nach Byte-Grenze entfernt. |
| Server-Dateicache | 2 GiB | Bereinigung nach jedem Schreibvorgang; unabhängig von Projektdaten. |
| Aktive Bauwarteschlange | 256 Schlüssel | Übrige gewünschte Schlüssel bleiben ohne Geometriekopie zurückgestellt. |
| Chunk-Netzanfragen | 2 gleichzeitig | Gemeinsame Einstellung für den vorhandenen Batch-Lader. |
| Exakter Nahbereich | 48 m | Keine geometrische Vereinfachung in diesem Bereich. |

Die 256 MiB sind die gemessene Artefaktgröße, kein vollständiger JavaScript-Heap- oder VRAM-Zähler. Texturen, Weltmodell, Materialobjekte und Browserkosten kommen hinzu. Der Zustand steht in `data-scene-runtime-render-budget`, Cache-Zähler in `data-scene-runtime-artifact-cache`; F8 erfasst CPU-, GPU-, Frame- und Ereignismessungen.

Der Regionen-Cache verdrängt bei voller Belegung keine weiterhin benötigte Region zugunsten einer anderen weiterhin benötigten Region. Ein erfolgloser Aufnahmeversuch wird bis zur nächsten Freigabe zurückgestellt. Damit kann eine große Übersicht nicht in eine Schleife aus Verdrängen und erneutem Kompilieren geraten; `aggregateCapacityDeferred` meldet diese Begrenzung.

`data-planning-area-compiler` meldet Anzahl, Wartestatus, Worker-Zeit und Speicher der Gebäudevorbereitung. Ihre 64 MiB sind ebenfalls eine weiche Grenze. Das Gruppieren der Modellreferenzen und die einmalige Inhaltsidentität neuer Referenzen laufen weiterhin auf dem Hauptthread; Konturen und Geschosspartitionen werden im Worker berechnet.

Der Serverzugriff prüft den Projekt-/Weltkontext vor jedem Cachezugriff. Inhaltsschlüssel enthalten Compiler-Version, Modellinhalt, Palette, Nachbargrenzen und Dachabhängigkeiten. Ladezeitstempel gehören nicht zur Identität. Ein laufender Serverzugriff kann die lokale Kompilierung höchstens 50 ms aufhalten. Fehler, Zeitüberschreitungen und volle Serverwarteschlangen führen zur lokalen Worker-Verarbeitung mit zeitweiser Netzpause. Ein Worker-Absturz wird begrenzt erneut versucht; es gibt keinen unbegrenzten Rückfall auf synchrone Hauptthread-Geometrie.

## Vertrag für neue Funktionen

1. **Autorität:** Modelländerungen erfolgen ausschließlich über einen ausdrücklichen Editor-Befehl. Rendern, Cachen, Culling und LOD dürfen keine `PlaceObject`- oder Migrationsbefehle erzeugen.
2. **Abhängigkeiten:** Neue Geometrieinputs müssen im Inhaltsschlüssel enthalten sein. Ein über Kachelgrenzen wirkendes Feature muss seine alten und neuen Einflussbereiche invalidieren.
3. **Exaktheit:** Auswahl, Entfernen, Kollision und Fachberechnungen behalten stabile Modell-IDs. Eine neue visuelle Vereinfachung muss getrennt von der exakten Geometrie getestet werden.
4. **Materialien:** Neue Attribute/Shader bleiben standardmäßig exakt, bis ein Compiler ihre Übertragung und Vereinfachung ausdrücklich unterstützt. Explizite Teilfarben müssen als solche gekennzeichnet bleiben.
5. **Lebenszyklus:** Erzeugte Buffer/Materialien brauchen definierte Freigabe bei Ersetzung, veralteten Jobs, Projektwechsel und Zerstörung. Keine unbegrenzten globalen Modellkopien.
6. **Messung:** Zusätzlich zu Geometrie- und Befehlstests eine repräsentative kalte und warme Fahrt sowie einen Bearbeitungsfall messen. Mittel-FPS allein genügen nicht; p95/p99, lange Einzelbilder, CPU/GPU, Queue, Bytes und sichtbarer Umfang gehören zum Vergleich.

## Verbindliche Absicherung bei Erweiterungen

Die frühere Auslieferung hatte Laufzeitbudgets und Funktionstests, aber keine verpflichtende Prüfung vor einer Veröffentlichung. Seit der Härtung gilt:

- **Installation:** Gleichzeitige Chunk- und Aggregate-Ergebnisse reservieren das gemeinsame Zeitfenster in FIFO-Reihenfolge. Wartende Aufnahmen sind begrenzt. NaN, negative Werte, Infinity und ungültige Zähler werden zurückgewiesen. Eine spätere Änderung des übergebenen Konfigurationsobjekts verändert den laufenden Controller nicht. Große Einzelartefakte und dringende Bearbeitungen bleiben bewusst zulässige, gezählte Ausnahmen.
- **Architektur:** `npm run check:architecture` prüft TypeScript-Importe einschließlich Aliasen, dynamischen Literalimporten und Re-Exports. Die als Worker-Code registrierten Compiler dürfen auch über Zwischenmodule nicht vom Browser-Einstieg erreichbar werden. Die Compiler dürfen nicht vom Befehlsversand oder dem bearbeitbaren Weltzustand abhängen. Neue direkte Worker- und `requestAnimationFrame`-Aufrufstellen über die in `performance/policy.json` geprüften Mengen hinaus stoppen den Check. Bestehende Aufrufstellen sind kein Freibrief für zusätzliche ungebremste Arbeit in ihren Callbacks.
- **Cache-Identität:** `performance/compiler-lock.json` hält den normalisierten SHA-256-Fingerabdruck der transitiven Compiler-Eingaben und der gelockten Abhängigkeiten. Der normale Build aktualisiert diese Datei niemals. Änderungen verlangen eine höhere `RENDER_COMPILER_VERSION` und anschließend `npm run performance:accept-compiler`. Auch reine Änderungen innerhalb dieser Abhängigkeitsmenge können konservativ einen Versionswechsel verlangen.
- **Ladeumfang:** `npm run check:bundle` prüft die tatsächlichen Produktionsdateien: anfänglich benötigtes JS/CSS einschließlich statischer Imports höchstens 720 KiB gzip, gesamtes JS/CSS einschließlich Worker und später geladener Module höchstens 960 KiB gzip, größtes einzelnes Skript höchstens 1664 KiB unkomprimiert. Diese Obergrenzen haben ungefähr 10–13 % Abstand zum Ausgangsbuild und wachsen nicht automatisch mit jeder Änderung. Sie sind Lade-/Parse-Schutzgrenzen, keine FPS-Grenzen.
- **Build und Veröffentlichung:** `npm run check` führt Architekturprüfung, Negativtests der Prüfmechanismen, Budgettests, bestehende Frontend-Tests, Typprüfung, Produktionsbuild und Größenprüfung aus. Der Docker-Build verlangt denselben Gesamtcheck und danach die Python-Tests des Server-Artefaktpfads. Der Workflow `Editor performance contract` verwendet diesen Build auf Pull Requests und Branch-Pushes. `Publish VECTOPLAN Update Source` hängt mit `needs: validate` von dessen Erfolg ab; fehlgeschlagene Prüfungen verhindern in diesem Workflow die Veröffentlichung.
- **Messvergleich:** Der Vergleich akzeptiert automatisch nur stationäre Aufnahmen mit passender Dauer, Browser-/CPU-Angabe, durchgehend gleicher Auflösung und vollständigen Kameradaten. Zwei beliebige Kamerafahrten ergeben kein „bestanden“. Projektrevision, tatsächliche GPU, visuelle Detailqualität, Hintergrundlast und Cachebedingungen sind zusätzlich festzuhalten; hierfür gibt es noch keinen durchgehend automatisierten GPU-Abnahmelauf.

Die neuen GitHub-Regeln sind als Repository-Dateien hinterlegt. Sie laufen auf GitHub erst nach Übernahme/Push; ein verpflichtender Statuscheck in den Branch-Regeln ist eine separate Repository-Einstellung und wurde hier nicht eingerichtet. Die lokalen Docker- und npm-Prüfungen sind bereits wirksam. Andere manuelle Veröffentlichungswege werden dadurch nicht automatisch gesperrt.

Die Prüfung der Compose-Defaults liegt beim Server-Koordinator in `tests/test_editor_deployment.py`. Sein Workflow `Editor deployment contract` ist auch Voraussetzung für Koordinator- und Desktop-Releases. Der Editor prüft seine eigenen TypeScript-/Python-Defaults unabhängig davon; sein Build benötigt kein übergeordnetes, möglicherweise privates Repository.

`AGENTS.md` und dieser Vertrag gelten auch für spätere Umbauten. Eine notwendige Änderung der Limits oder registrierten Ausnahmen braucht eine Begründung mit Vergleichsmessung. Eine Änderung ausschließlich zum Grünstellen eines Checks ist keine Leistungsabsicherung.

**Verbleibende Grenzen:** Sichtbare/exakte Geometrie kann weiterhin das weiche 256-MiB-Budget überschreiten; große einzelne GPU-Uploads und zwingende Bearbeitungsübergänge sind noch nicht hart portioniert. AST-Regeln erkennen registrierte Architekturverletzungen, nicht die Laufzeitkomplexität beliebigen neuen Codes. Das System fängt damit häufige Rückfälle früh ab, liefert aber noch keine allgemeine 60-FPS-Garantie für beliebige Erweiterungen und Stadtgrößen.

Härtungs-Prüfstand vom 13.09.2026: Gesamtcheck mit 517 gemeldeten Frontend-Tests, Typprüfung und Produktionsbuild unter Windows und im Linux-Docker-Build bestanden. Die abschließend ergänzte Prüfung gegen nicht erfasste lokale Zwischenmodule wurde mit allen sechs Architektur-Negativtests und der echten Importstruktur erneut geprüft. Acht Server-Artefakttests und der separate Koordinator-Deployment-Test bestehen. Das getestete Laufzeit-Image enthält `main-Bb_ciVUn.js` (Image-Manifest `d29743fcb2423c6815c4466cd51fa7894026652095f1d9f4b7f334bc5f65a3d9`). Für diese Härtung wurde kein neuer GPU-/FPS-Vergleich aufgenommen.

## Prüfungen und weitere Ausbaustufen

### Mobile Standortkamera und Scan-Veröffentlichung

`camera/mobile_walk.ts` wird ausschließlich bei `client_source=mobile` von der tatsächlichen `scene/scene_runtime.ts` eingebunden. Eigentümer und Lebenszyklus sind die vorhandene SceneRuntime; Eingaben kommen über einen auf Parent-Origin, Window, Projekt und Sitzungsnonce begrenzten Relay. Es gibt eine aktuelle Messprobe, keine neue Animationsschleife, keinen Worker und keine Geometriekompilierung. Die Kamera-Aktualisierung verwendet vorhandene geografische Earth-Grid- und Geländedaten; sie führt keine zusätzlichen Szenen-Raycasts aus. Sensorupdates ersetzen während des aktivierten Gehmodus die normalen Kameraeingaben. Fehlende, alte oder ungenaue Daten frieren die Kamerapose ein, Abschalten/Abort/Dispose stellen die vorherige Pose wieder her.

Eine von der Cloud bestätigte Projektveröffentlichung löst den vorhandenen `requestFullRefresh` aus. Es gibt höchstens einen laufenden Abruf, eine neueste vorgemerkte Revision und bei Fehler mindestens fünf Sekunden Abstand. Ausgeblendete oder zerstörte Ansichten starten keinen neuen Abruf; verspätete Bestätigungen werden nicht auf ein anderes Projekt übernommen. Rohvideo, Messreihen und private Zwischenresultate sind kein Editor-Artefakttransport. Der unten beschriebene neue Kanal enthält ausschließlich begrenzte Anzeigegeometrie. `test:mobile-walk` prüft Achsen/Position, unbrauchbare Sensoren, Origin/Window-Grenzen, Abort/Wiederherstellung, konkurrierende Aktualisierung und Vorschaugeometrie. Der vollständige Produktionscheck bleibt unverändert verpflichtend.

### Begrenzte mobile Scan-Vorschau

`scene/mobile_scan_preview.ts` gehört der SceneRuntime. Der vorhandene
`vectoplan-world-preview/1`-Kanal verlangt weiterhin den exakten geladenen
Weltframe und eine Framequittung. Zusätzlich liefert der angeschlossene private
Mobile-GeoRef-Adapter `vectoplan-geographic-scan-candidate/1`: bereits serverseitig
registrierte WGS84/NHN-Punkte. Der Renderer projiziert diese einmal beim Empfang
in den tatsächlich geladenen Earth-Grid-Frame; er schätzt keine Sensorparameter.
Die Erweiterung ist nötig, damit der Server keinen unbekannten Editorframe oder
eine Framequittung erfinden muss. Lokale maßstabslose Punkte bleiben unzulässig.
Framewechsel löschen die Vorschau. Source-Hash, Höhenbezug, Unsicherheits- und
Mengenprüfung sind obligatorisch; der Kanal bestätigt keine Modellfreigabe.
Der Drawcall und die Buffergrenze bleiben gleich; kein zusätzlicher Worker oder
RAF. Die Umrechnung erfolgt nicht im Renderloop. Die CPU-/Strukturtests sind
keine neue GPU/FPS-Messung; ein vergleichbarer physischer Handy-Scan fehlt.

Das Overlay besitzt einen `THREE.Points`-Drawcall, maximal 1.600 Punkte und 38.400
Bytes Positions-/Farbattribute. Es nutzt die vorhandene Runtime-Aktualisierung;
keine neue RAF-Schleife, kein Worker, keine Geometriekompilierung, keine Modellkopie
und kein Editor-Schreibbefehl. Der Renderer verwendet Depth-Test und schreibt keine
Tiefe. Neue Daten ersetzen die alten Buffer; Projekt-/Framewechsel, veraltete
Zustände nach 15 Sekunden, Ausblenden und Dispose entfernen die Anzeige. Diese
Obergrenze verändert bestehende Chunk-/Aggregate-Budgets nicht.

`test:mobile-walk` umfasst zusätzlich `tests/mobile_scan_preview.test.ts`:
Frame-/Mengen-/Zahlenprüfung, Bufferersetzung und Freigabe ohne Modellmutation.
Der vollständige `npm run check` einschließlich Architektur-, Compiler-Lock-,
Typ- und Bundleprüfung besteht. Der Compiler bleibt v6, da die transitive
Compilerabhängigkeitsmenge unverändert ist. Docker verlangt weiterhin dasselbe
Gate und die acht Python-Artefakttests.

Gemessen am 13.09.2026 mit genau diesem Overlaymodul und dem echten texturierten
Test-1-GLB, 27.530 Dreiecke, RTX 3070 / ANGLE D3D11, Chrome 152, 809×540, Pixelratio 1,
gleiche Kamera, je 15 Sekunden: ohne Overlay 74,72 FPS, p95 13,4 ms, p99 13,5 ms,
max. 40,1 ms, 5 Drawcalls; mit 1.600 Punkten 74,85 FPS, p95 13,4 ms, p99 13,5 ms,
max. 26,8 ms, 6 Drawcalls. Das ist ein isolierter Vergleich der zusätzlichen
Darstellungsarbeit, kein vollständiger Stadt-, Kalt-/Warmfahrt- oder
Bearbeitungsbenchmark. Die Testpunkte wurden der bereits registrierten Geometrie
entnommen; diese Messung belegt keine neue Live-Georeferenzierung.

Messdatei im Analytics-Nachbarprojekt:
`integration/evidence/live-preview/render-1600-points.json`.
Getestetes Editor-Image-Manifest:
`ae35f051f841aae4bb376380a755419effaadff6a57ad68dc5abbfda0315b52a`.

`npm run check` führt die bestehende Frontend-Suite einschließlich `test:render-pipeline`, Typprüfung und Produktionsbuild aus. `python -m pytest tests/test_render_artifacts.py` prüft den Servercache. `npm run performance:compare -- baseline.json candidate.json` vergleicht gespeicherte F8-Aufnahmen automatisch. Exit 1 meldet mehr als 15 % Rückschritt bei durchschnittlicher Bildzeit, p95 oder p99. Exit 2 meldet unzureichend vergleichbare Szenen, Kameras, Auflösungen oder Ladesituationen sowie ungültige Aufnahmedateien. Die Compiler-Version ist Bestandteil neuer Aufnahmen. Hardwarelast, identische Fahrstrecke und Cachebedingungen müssen zusätzlich kontrolliert werden.

Worker-Zeiten aus Funktionstests sind kein GPU-/FPS-Benchmark; dafür dient die Aufnahme im realen Browser mit F8.

Prüfstand der ursprünglichen Auslieferung: Gesamtcheck mit 503 Frontend-Tests, Typprüfung und Produktionsbuild erfolgreich. Danach wurde die zusätzliche Absicherung gegen wiederholten Regionenaufbau bei vollem Cache mit der gesamten Render-Suite (17 Tests) und erneuter Typprüfung und Produktionsbuild geprüft. Alle 8 Python-Tests für Server-Cache, Kontextprüfung, Eingabegrenzen und Compiler-Zeitlimit bestehen. Der lokal gestartete Container enthält `main-BLOwjhIo.js` (Image-Manifest `dbd77abeca55fa983134a73c84b8f3315be41192c476aeacd9912971bd8fae83`).

Die Detailhierarchie umfasst Oberflächen innerhalb einer Kachel und zusätzliche Sammeldarstellungen über Kachelgrenzen. Ferne Geometrie wird derzeit nach dem vorhandenen `surface-shell.v1`-Abruf der Welt aus dem Artefaktcache oder Compiler bereitgestellt. Ein eigener serverseitiger Sichtkatalog zum direkten Abruf ferner Render-Kacheln ohne diesen Modellabruf ist eine weitere Ausbaustufe. GPU-Uploads einzelner großer Meshes sind noch nicht in harte Seitenbudgets zerlegt; das Installationsbudget begrenzt die Aufnahme mehrerer Artefakte und meldet Ausnahmen für große Einzelartefakte. Diese Grenzen bleiben messbar und dürfen nicht als uneingeschränkte FPS- oder Größen-Garantie beschrieben werden.

Die automatische Detailanpassung reagiert auch während länger laufender Bauwarteschlangen auf anhaltende Bildzeitüberschreitungen. Der Median aus 60 Bildern filtert einzelne Lade-/GC-Ausreißer; vier schnelle Messfenster erlauben eine schrittweise Rückkehr zu höheren Details. Die Rückkopplung nutzt die Gesamtbildzeit, keinen getrennten GPU-Regler. Die Byte-Grenzen begrenzen Arbeitseinheiten, sind aber kein Echtzeitbetriebssystem und keine harte Obergrenze für Treiber-, Shader- oder Garbage-Collector-Pausen.

## Bisherige Live-Messungen

Die kompakten Messwerte und Kamerakontexte stehen in [performance-results.json](performance-results.json). Die Projekt-URL auf Port 5200 lädt den Auslieferungsbuild und gibt die Bedienung frei. Die ausführlichen Aufnahmen entstanden überwiegend direkt auf Port 5100, weil die Browsersteuerung F8 im verschachtelten Projektfenster nicht auslösen konnte. Im normalen Einstieg wurde der korrekte Build samt Darstellung geprüft; ein momentaner FPS-Diagnosewert ist kein Ersatz für eine vollständige Aufnahme.

Auslieferungsbuild `main-BLOwjhIo.js`, direkt bei 882×912 Pixeln, je 15 Sekunden:

| Szenario | Ø FPS | p95 | p99 | Größtes Einzelbild |
|---|---:|---:|---:|---:|
| Weite Planung aus 234 m Höhe, 782–850 geladene Chunks | 47,55 | 40,0 ms | 53,3 ms | 120,2 ms |
| Rückkehr in die Nahansicht, 993–1049 geladene Chunks | 72,20 | 13,5 ms | 26,7 ms | 106,7 ms |

Die weite Ansicht hielt anschließend 29 Regionen-Batches für 225 Kacheln bei 33.511.712 Bytes; 26 weitere Regionen waren wegen des vollen 32-MiB-Caches zurückgestellt und es lief kein Aggregate-Job. Die Summe der weiter benötigten Geometrie-Artefakte lag bei 383.444.192 Bytes und wurde korrekt als Speicherdruck gemeldet. Der Aufbau derselben Regionen wiederholt sich bei unverändertem Arbeitsbereich nicht fortlaufend. Beide Aufnahmen enthalten keine ausstehenden Editor-Schreibbefehle. Der geladene Umfang unterscheidet sich von den früheren Aufnahmen; auch hier ist kein isolierter Beschleunigungsfaktor ableitbar.

Build `main-CcqJgU5e.js`, unmittelbar vor der letzten Regionen-Cache-Absicherung, direkt bei 882×912 Pixeln:

| Szenario | Ø FPS | p95 | p99 | Größtes Einzelbild |
|---|---:|---:|---:|---:|
| Planung mit Geschosswerkzeug, 930–1046 Chunks | 73,39 | 13,5 ms | 26,7 ms | 39,9 ms |
| Weite Übersicht aus 234 m Höhe, 1278–1326 Chunks | 43,42 | 40,0 ms | 40,2 ms | 66,7 ms |
| Rückkehr aus der Übersicht in die Nahansicht | 70,53 | 13,7 ms | 26,8 ms | 106,7 ms |

In der ersten Aufnahme gab es keine lange Hauptthread-Aufgabe. In der weiten Übersicht stiegen die sichtbaren Render-Kacheln auf über 700; das weiche Geometriebudget wurde überschritten und die Detailregelung erreichte ihren maximalen Bildschirmfehler. Diese Situation ist noch kein belastbarer 60-FPS-Betrieb. Nachgeladene Bereiche können bis zur Bereitstellung fehlen. Die vorhandenen Detailstufen und das Speicherbudget begrenzen den aktuellen Arbeitsbereich; sie ersetzen keinen direkten serverseitigen Fernweltkatalog.

Gleiches lokales Projekt und Viewport 856×806, 15 Sekunden mit laufendem Nachladen. Kameraposition, aktives Werkzeug und geladener Umfang unterscheiden sich; dies ist eine praktische Wiederholungsmessung und kein vollständig kontrollierter A/B-Benchmark.

| Messung | Ø FPS | p95 Bildzeit | p99 Bildzeit | Größtes Einzelbild |
|---|---:|---:|---:|---:|
| Ausgangszustand, `perf_f34732d1847b4e2f` | 30,39 | 106,3 ms | 226,8 ms | 400 ms |
| Artefakt v4, vor kachelübergreifenden Batches und Matrixcache | 72,19 | 13,5 ms | 26,8 ms | 66,7 ms |

Die v4-Aufnahme beinhaltet 506–567 geladene Chunks, während die Ausgangsmessung 348–393 umfasste. Sie zeigt flüssiges Nachladen in dieser Ansicht; aus den unterschiedlichen Bedingungen lässt sich kein isolierter Beschleunigungsfaktor ableiten. Weitere Aufnahmen müssen Compiler-/Build-Version und sichtbaren Umfang mitführen.

Eine direkte Editor-Aufnahme mit v5 (882×912, Ego-Ansicht, `perf_e42ba7b042d142c3`, 391–459 geladene Chunks) erreichte 74,32 FPS, p95 13,4 ms und p99 13,5 ms. In der anschließenden Planungsansicht mit Geschosswerkzeug (`perf_60da238f353c4461`, 1143–1303 Chunks) gab es dagegen 39,26 FPS, p95 80 ms, p99 253,3 ms und ein Einzelbild von 1040,2 ms. Diese Aufnahme enthält zusätzliche Tastatureingaben. Sie begründete die getrennte Gebäudevorbereitung und die übertragbare Hervorhebung in v6; sie ist kein identischer Vergleich zur Ego-Ansicht.
