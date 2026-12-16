# 🐈 Cat at Home

**Eine lebendige Pixel-Katze für dein Home-Assistant-Dashboard.** Sie wohnt in einer kleinen Landschaft hinter einer beliebigen Karte, reagiert auf das echte Wetter und den echten Sonnenstand, lässt sich streicheln und füttern und läuft auf Wunsch über das ganze Dashboard.

[English](README.md)

![Die Katze streift über das Dashboard](docs/roaming.gif)

## Was sie kann

- **Hintergrund für jede Karte:** Bubble Card, Mushroom, Kacheln und andere liegen darüber und bleiben bedienbar.
- **Echtes Wetter, echter Himmel:** Regen, Schnee, Nebel, Sturm, Gewitter. Die Sonne wandert von links nach rechts in ihrer echten Höhe, im Winter also flacher. Auf- und Untergang haben eigene Farben, der Mond zeigt die echte Phase.
- **Zum Anfassen:** Katze antippen = streicheln, gut eine Sekunde gedrückt halten = Wollknäuel werfen, Napf antippen = füllen, festhalten und ziehen = hochheben. Es gibt keinen Hunger und keine Pflichten.
- **Streifzug, wenn du willst:** Mit `roam: true` springt sie von Karte zu Karte, jagt Mäuse, die aus den Karten klettern, spielt mit Wolle, hinterlässt feine Kratzspuren, die wieder verblassen, und lässt den Schwanz über die Kante baumeln. Ein Tipp auf den Napf ruft sie heim. Standardmäßig ist das aus.
- **Anpassbar:** 8 Katzen, 6 Umgebungen, 6 Häuser, 4 Jahreszeiten, jede Kartengröße. Die Fenster können deinen echten Lampen folgen, der Schornstein deiner echten Heizung.

![Umgebungen](docs/environments.png)
![Häuser](docs/houses.png)
![Alle Katzen](docs/cats.png)
![Bewegungen](docs/movements.gif)

**Ohne Home Assistant ausprobieren:** `demo/index.html` per Doppelklick öffnen. Dort siehst du alle Katzen, Bewegungen, Umgebungen, Häuser und Wetterlagen, mit Regler für die Uhrzeit.

## Einbauen

Getestet mit Home Assistant 2026.12 und seinen Standardkarten sowie mit Bubble Card 3.4 und Mushroom 5.4 (beide nicht nötig). Auch die Streifzüge funktionieren auf Standardkarten.

**Marketplace (ab Home Assistant 2026.11):**
1. Einstellungen → **Marketplace** → oben rechts **Add from link**.
2. `https://github.com/Serverautism/CatAtHome` eintragen und hinzufügen. Fragt er nach dem Typ, **Dashboard** wählen. Dafür muss ein GitHub-Konto verbunden sein, Home Assistant fragt danach.
3. **Cat at Home** öffnen, installieren und den Browser neu laden.

**HACS (ältere Versionen):** HACS → ⋮ → **Benutzerdefinierte Repositories** → `https://github.com/Serverautism/CatAtHome`, Typ **Dashboard**. Dann **Cat at Home** herunterladen und die Seite neu laden.

**Von Hand:** `dist/cat-at-home-card.js` nach `/config/www/` kopieren. Danach unter Einstellungen → Dashboards → ⋮ → Ressourcen `/local/cat-at-home-card.js?v=0.3.1` als **JavaScript-Modul** eintragen.

Anschließend Dashboard bearbeiten → **Karte hinzufügen** → **Cat at Home**. Alles lässt sich im Editor einstellen. Die vollständige Liste der Optionen steht in der [englischen Anleitung](README.md#options), eine fertige Begrüßungskarte in [docs/greeting-bubble-card.yaml](docs/greeting-bubble-card.yaml).

## Gut zu wissen

- Sitzt die Katze auf einer anderen Karte, gilt ein Tipp auf die Katze der Katze und nicht dem Knopf dahinter.
- Beim Bearbeiten des Dashboards bleibt sie zu Hause, bei offenem `#pop-up` ist sie ausgeblendet.
