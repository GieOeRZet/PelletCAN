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
  pokoj_pn:  { name: Mój pokój }     # własna nazwa na etykiecie
doors:                 # otwarte = uchylone 15°
  wejsciowe: { entity: binary_sensor.drzwi_wejsciowe }
windows:               # otwarte = uchył skrzydła
  salon:       { entity: binary_sensor.okno_tarasowe }
  sypialnia_l: { entity: binary_sensor.okno_sypialnia_lewe }
shutters:              # cover z current_position (100 = podniesiona)
  salon: { entity: cover.roleta_salon }
lamps:                 # dodatkowe lampy; efekt = pierścień wielobarwny, bez efektu = rgb_color
  lustro_wc: { entity: light.lustro_wc }
```

Pomieszczenia: `garderoba lazienka sypialnia pokoj_pn salon jadalnia kuchnia przedpokoj pokoj_pd kotlownia wiatrolap wc spizarnia`.
Drzwi: `wejsciowe kotlownia wiatrolap wc pokoj_pd sypialnia pokoj_pn garderoba lazienka spizarnia`.
Okna (skrzydła): `sypialnia_l sypialnia_p pokoj_pn_l pokoj_pn_p salon jadalnia lazienka pokoj_pd_l pokoj_pd_p kotlownia kuchnia_l kuchnia_p`.
Rolety: `sypialnia pokoj_pn salon jadalnia lazienka pokoj_pd kotlownia kuchnia`.
Bez encji: drzwi uchylone, okna zamknięte, rolety podniesione. Dotknięcie drzwi, okna lub rolety otwiera okno encji.

Wykończenie: okna i rolety złoty dąb, drzwi wewnętrzne dąb arctic, wejściowe antracyt. Taras: PSK, uchylne lewe skrzydło. Bez mebli, wyjątkiem jest WC (`src/wc.js`); jego plafon świeci razem ze światłem pokoju `wc`.
Przedpokój, salon, jadalnia, kuchnia (jedna ciągła podłoga) i łazienka: gres drewnopodobny 20 x 120 cm, wzdłuż osi taras-kuchnia, przesunięcie 1/3 na przemian.
Sypialnia z garderobą i oba pokoje: panele w tym samym układzie (wymiar deski przyjęty 20 x 120 cm).
Wiatrołap ze spiżarnią: biały gres "marmur" 60 x 60 cm; kotłownia: gres "beton" 60 x 60 cm; WC: gładki biały 60 x 60 cm, ściany w płytkach 25 x 75 cm; wszystkie fuga na fugę.
Skrzydła wewnętrzne mają 5 pasków: `glass` w `src/plan.js` mówi, ile z nich (od góry) to mleczna szyba.

## Zmiany względem rzutu
- Drzwi spiżarni przeniesione z kuchni na wiatrołap (70/200, przesuwne).

## Założenia (rzut ich nie podaje)
Sufit jest niewidoczny, ale zatrzymuje słońce: światło dzienne wpada tylko przez okna.
Wysokość ścian 260 cm, grunt 47 cm poniżej podłogi (stopnie po 15 cm).
Salon: opis na rzucie 422 cm, rysunek (i suma 1316) daje 407 cm - przyjęto rysunek.
Pominięto dach, okna dachowe, donice i zieleń.

## Praca nad kodem
`npm install && npm test && npm run build` - dane domu są w `src/plan.js`.
`dist/podglad.html` działa w przeglądarce bez Home Assistanta.
