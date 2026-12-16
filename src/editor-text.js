// Labels of the visual editor. English is the default; add a language by adding a block with the same keys.
export const TEXT = {
  en: {
    entity: 'Weather', sun: 'Sun', cat: 'Cat', environment: 'Environment', house: 'House', season: 'Season', roam: 'Let the cat roam the whole dashboard', toys: 'Plays with yarn and mouse',
    sleep_from: 'Sleeps from (hour)', sleep_to: 'Wakes up (hour)', house_lights: 'Windows light up with these lights', house_heating: 'Chimney smokes while these are heating',
    pixel_size: 'Pixel size', ground_height: 'Ground height (px)', height: 'Minimum height (px)', shade: 'Darken the top so text stays readable', card: 'Card shown on top of the scene (YAML)',
    link: 'Link the little house to your real home', size: 'Size and display',
    help: {
      roam: 'It leaves its own card, jumps between the other cards and comes home to eat and sleep.', toys: 'By itself, at home and while roaming. You can always throw the yarn: press the cat for a second.',
      house_lights: 'Optional. While one of these is on, the windows of the little house are lit. Empty: whenever it is dark outside.', house_heating: 'Optional. While one of these is heating, the chimney smokes. Empty: when it is colder than 13 °C outside.',
      pixel_size: '0 = automatic. Larger values make the cat, house and trees bigger.', ground_height: '0 = automatic. Useful to make room for buttons at the bottom.', height: '0 = automatic. In section dashboards the size is set in the Layout tab.', card: 'Any card, for example a greeting card. Empty: only the scene.',
    },
    o: { orange: 'Orange tabby', grey: 'Grey tabby', brown: 'Brown tabby', black: 'Black', tuxedo: 'Tuxedo', white: 'White', calico: 'Calico', siamese: 'Siamese', meadow: 'Meadow', forest: 'Forest', garden: 'Garden', mountains: 'Mountains', beach: 'Beach', city: 'City', cottage: 'Cottage', halftimber: 'Half-timbered house', beachhouse: 'Beach house', modern: 'Modern house', cabin: 'Log cabin', townhouse: 'Town house', none: 'No house', auto: 'Automatic', spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' },
  },
  de: {
    entity: 'Wetter', sun: 'Sonne', cat: 'Katze', environment: 'Umgebung', house: 'Haus', season: 'Jahreszeit', roam: 'Katze darf über das ganze Dashboard laufen', toys: 'Spielt mit Wollknäuel und Maus',
    sleep_from: 'Schläft ab (Uhr)', sleep_to: 'Wacht auf (Uhr)', house_lights: 'Fenster leuchten mit diesen Lampen', house_heating: 'Schornstein raucht, wenn diese heizen',
    pixel_size: 'Pixelgröße', ground_height: 'Bodenhöhe (Pixel)', height: 'Mindesthöhe (Pixel)', shade: 'Oben abdunkeln, damit Text lesbar bleibt', card: 'Karte, die über der Landschaft liegt (YAML)',
    link: 'Das kleine Haus mit deinem echten Zuhause verknüpfen', size: 'Größe und Darstellung',
    help: {
      roam: 'Sie verlässt ihre Karte, springt zwischen den anderen Karten und kommt zum Fressen und Schlafen heim.', toys: 'Von selbst, zu Hause und beim Streifzug. Das Knäuel kannst du immer werfen: Katze eine Sekunde gedrückt halten.',
      house_lights: 'Freiwillig. Ist eine davon an, leuchten die Fenster des kleinen Hauses. Leer: immer, wenn es draußen dunkel ist.', house_heating: 'Freiwillig. Heizt eines davon, raucht der Schornstein. Leer: wenn es draußen unter 13 °C hat.',
      pixel_size: '0 = automatisch. Größere Werte machen Katze, Haus und Bäume größer.', ground_height: '0 = automatisch. Schafft zum Beispiel unten Platz für Knöpfe.', height: '0 = automatisch. Bei Dashboards mit Abschnitten stellst du die Größe im Reiter „Layout“ ein.', card: 'Eine beliebige Karte, zum Beispiel eine Begrüßung. Leer: nur die Landschaft.',
    },
    o: { orange: 'Orange getigert', grey: 'Grau getigert', brown: 'Braun getigert', black: 'Schwarz', tuxedo: 'Schwarz-weiß', white: 'Weiß', calico: 'Dreifarbig', siamese: 'Siam', meadow: 'Wiese', forest: 'Wald', garden: 'Garten', mountains: 'Berge', beach: 'Strand', city: 'Stadt', cottage: 'Häuschen', halftimber: 'Fachwerkhaus', beachhouse: 'Strandhaus', modern: 'Modernes Haus', cabin: 'Blockhütte', townhouse: 'Stadthaus', none: 'Kein Haus', auto: 'Automatisch', spring: 'Frühling', summer: 'Sommer', autumn: 'Herbst', winter: 'Winter' },
  },
};
export const texts = (hass) => TEXT[(hass?.locale?.language || hass?.language || 'en').slice(0, 2)] || TEXT.en;
