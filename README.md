# 🐈 Cat at Home

**A living pixel cat for your Home Assistant dashboard.** It lives in a little landscape behind any card you like, follows your real weather and the real position of the sun, wants to be petted and fed, and can roam your whole dashboard if you let it.

[Deutsche Anleitung](README.de.md)

![The cat roams the dashboard](docs/roaming.gif)

![A day passes: the sun rises on the left and sets on the right](docs/day.gif)

## Features

- **Works as a background.** Put any card on top: Bubble Card, Mushroom, tiles, entities … it stays fully usable.
- **No other custom card needed.** Roaming works on Home Assistant's built-in cards too (tiles, entities, thermostat, stacks …), in sections, masonry and sidebar views. Bubble Card and Mushroom are supported, not required.
- **Real weather and sky.** Rain, snow, fog, storm and lightning. The sun moves from left to right with its real height, lower in winter. Sunrise and sunset have their own colours, and the moon shows its real phase.
- **Interactive.** Tap the cat to pet it, press it for a good second to throw a ball of yarn, tap the bowl to fill it, drag the cat to pick it up and put it down somewhere else. No chores: it never gets hungry or sad.
- **Optional roaming.** With `roam: true` it leaves its card, jumps from card to card, chases mice that climb out of your cards, plays with yarn, leaves faint claw marks that fade away and dangles its tail over the edge. Tap the bowl and it runs home. Off by default.
- **Yours.** 8 cats, 6 environments, 6 houses, 4 seasons, every card size. Windows can follow your real lights and the chimney your real heating.
- **Light.** One file, no image files, no dependencies, no network requests. It pauses when it is not visible and respects *reduce motion*.

![Environments](docs/environments.png)
![Houses](docs/houses.png)
![All cats](docs/cats.png)
![Movements](docs/movements.gif)

**Try it without Home Assistant:** download the project and open `demo/index.html` with a double click. It shows every cat, movement, environment, house and weather, with a slider for the time of day.

## Install

Tested with Home Assistant 2026.12 and its built-in cards, and with the optional Bubble Card 3.4 and Mushroom 5.4.

### Marketplace (Home Assistant 2026.11 or newer)
1. Settings → **Marketplace** → **Add from link** (top right).
2. Enter `https://github.com/Serverautism/CatAtHome` and select **Add**. If it asks for a type, choose **Dashboard**. Home Assistant needs a connected GitHub account for this and asks for it.
3. Open **Cat at Home**, install it and reload the browser.

### HACS (older versions)
1. HACS → ⋮ → **Custom repositories** → add `https://github.com/Serverautism/CatAtHome`, type **Dashboard**.
2. Download **Cat at Home** and reload the browser.

### By hand
1. Copy `dist/cat-at-home-card.js` to `/config/www/`.
2. Settings → Dashboards → ⋮ → Resources → add `/local/cat-at-home-card.js?v=0.3.1` as **JavaScript module**.

Then edit a dashboard → **Add card** → **Cat at Home**. Everything can be set in the visual editor.

## Example

```yaml
type: custom:cat-at-home-card
entity: weather.forecast_home
cat: orange
environment: meadow
house: cottage
roam: true
card:                       # the card on top, optional
  type: custom:mushroom-template-card
  primary: "Hello, {{ user }}"
  secondary: "{{ states('sensor.time') }}"
  icon: mdi:home
```

A complete greeting card with Bubble Card: [docs/greeting-bubble-card.yaml](docs/greeting-bubble-card.yaml). If the card on top has its own background colour, make it transparent there.

## Options

| Option | Default | Description |
|---|---|---|
| `entity` | – | Weather entity |
| `card` | – | Any card to show on top of the scene |
| `cat` | `orange` | `orange`, `grey`, `brown`, `black`, `tuxedo`, `white`, `calico`, `siamese` |
| `environment` | `meadow` | `meadow`, `forest`, `garden`, `mountains`, `beach`, `city` |
| `house` | `cottage` | `cottage`, `halftimber`, `beachhouse`, `modern`, `cabin`, `townhouse`, `none` |
| `season` | `auto` | `auto`, `spring`, `summer`, `autumn`, `winter` |
| `roam` | `false` | The cat may walk across the whole dashboard |
| `toys` | `true` | Plays with yarn and mouse by itself, at home and while roaming. Pressing the cat always throws the yarn |
| `sleep_from`, `sleep_to` | `22`, `7` | When it sleeps (full hours) |
| `house_lights` | – | Windows light up while one of these entities is on. Without it: whenever it is dark |
| `house_heating` | – | Chimney smokes while one of these is heating. Without it: below 13° |
| `pixel_size` | auto | Size of one pixel in px |
| `ground_height` | auto | Height of the ground in px, for example to make room for buttons |
| `height` | auto | Minimum height in px |
| `shade` | `true` | Darkens the top so text stays readable |
| `fps` | `30` | Frames per second, 5–60 |
| `sun` | `sun.sun` | Sun entity |

## Good to know

- While the cat sits on another card, taps on the cat go to the cat, not to the button behind it.
- The cat stays at home while you edit the dashboard, and hides while a `#pop-up` is open.

## Development

```bash
npm install
npm test        # behaviour and sky, simulated hours
npm run build   # writes dist/cat-at-home-card.js and demo/demo.js
```

| File | What it does |
|---|---|
| `src/world.js` | What the cat does. Pure logic, testable without a browser |
| `src/gait.js` | Steps and jumps as maths: planted paws never slide |
| `src/cat-sprite.js`, `src/coats.js` | Drawing the cat and its coats |
| `src/environments.js`, `src/houses.js` | Landscapes, trees, houses |
| `src/scene.js`, `src/sky-math.js` | Sky, sun, moon, weather |
| `src/roam.js` | Finds the other cards and draws the cat on top of them |
| `src/card.js`, `src/editor.js` | The card and its visual editor |
| `src/editor-text.js` | Editor texts in English and German. To add a language, copy a block |

For a quick look at other weather, set `demo:` on the card, for example `demo: {weather: snowy, elevation: 12, up: true, progress: 0.4, hour: 11, temp: -3}`.

## License

MIT. All graphics are drawn in code and made for this project.
