# Rzut domu 2,5D - karta Home Assistant

Własna karta (three.js, bez gotowych integracji floorplan). Geometria w centymetrach z rzutu 1316 x 944.

## Instalacja
1. Skopiuj `dist/floorplan-3d-card.js` do `/config/www/`.
2. Ustawienia → Pulpity → Zasoby: `/local/floorplan-3d-card.js`, typ *Moduł JavaScript*.
3. Dodaj kartę:

```yaml
type: custom:floorplan-3d-card
# wszystko poniżej jest opcjonalne
elevation: 70        # kąt widoku z góry (90 = pionowo)
azimuth: 0           # obrót; 0 = wejście na dole
wall_height: 260     # cm
labels: true
mirror: false        # true, jeśli dom zbudowano w odbiciu lustrzanym
rooms:
  salon:     { light: light.salon }
  kotlownia: { light: light.kotlownia }
doors:
  wejsciowe: { entity: binary_sensor.drzwi_wejsciowe }
```

Pomieszczenia: `garderoba lazienka sypialnia pokoj_pn salon kuchnia komunikacja pokoj_pd kotlownia wiatrolap wc spizarnia`.
Drzwi: `wejsciowe kotlownia wiatrolap wc pokoj_pd sypialnia pokoj_pn garderoba lazienka spizarnia salon` (salon = tarasowe przesuwne).
Bez czujnika drzwi są uchylone o 15°; z czujnikiem pokazują stan (zamknięte / otwarte).

## Zmiany względem rzutu
- Drzwi spiżarni przeniesione z kuchni na wiatrołap (70/200, przesuwne); regał z tej ściany przestawiony na wschodnią.

## Założenia (rzut ich nie podaje)
Wysokość ścian 260 cm, grunt 47 cm poniżej podłogi (stopnie po 15 cm), wygląd mebli i kotła.
Salon: opis na rzucie 422 cm, rysunek (i suma 1316) daje 407 cm - przyjęto rysunek.
Pominięto dach, okna dachowe, donice i zieleń.

## Praca nad kodem
`npm install && npm test && npm run build` - dane domu są w `src/plan.js`.
`dist/podglad.html` działa w przeglądarce bez Home Assistanta.
