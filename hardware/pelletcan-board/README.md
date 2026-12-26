# PelletCAN v1.1 – płytka ESP32-C6 + CAN + 2 wyjścia

**Status: prototyp, jeszcze niewykonany ani nieuruchomiony.** Zamów najpierw najmniejszą partię, najlepiej po sprawdzeniu projektu przez elektronika.

47 × 43 mm, 2 warstwy, wszystkie elementy po jednej stronie, 2 otwory M2. Przyciski zacisku wystają ok. 1,5 mm poza krawędź.

| Funkcja | Rozwiązanie |
|---|---|
| ESP32, Wi-Fi, Bluetooth | ESP32-C6-WROOM-1U-N4 (4 MB flash, Wi-Fi 2,4 GHz, BLE), zamiennie -N8 |
| Antena | złącze U.FL na module; potrzebny przewód U.FL–SMA i antena 2,4 GHz |
| CAN | kontroler w ESP32-C6 + SN65HVD230 (CAN 2.0A/B; SDO obsługuje program) |
| Terminacja | SW3: ON = rezystor 120 Ω dołączony |
| Zasilanie | 5 V z zacisku J2 albo USB-C; diody nie pozwalają, by jedno źródło zasilało drugie |
| Mały pobór z kotła | przetwornica impulsowa AP63203 i kondensator 220 µF na krótkie impulsy Wi-Fi |
| Wyjścia WY1, WY2 | przekaźniki półprzewodnikowe, **domyślnie normalnie zamknięte (NC)** |

## Zaciski (jeden rząd, sprężynowe z przyciskiem, przewód 0,2–1,5 mm²)

`WY1 WY1 | WY2 WY2 | 5V | GND | H | L | H | L`

H i L są podwójne, żeby dało się poprowadzić magistralę dalej; wystarczy użyć jednej pary.
WY1 i WY2: biegunowość dowolna, **maks. 30 V i 80 mA. Nie podłączać 230 V.** Opór zamkniętego wyjścia: do 16 Ω. Nadają się do wejść sterujących (termostat, zezwolenie), nie do zasilania pomp ani cewek.

GND musi być połączone z masą sterowanego urządzenia także przy zasilaniu z USB.
Nie ma izolacji galwanicznej CAN: gdy płytka jest podłączona do kotła, przez USB łącz ją z laptopem na baterii albo wgrywaj przez Wi-Fi.
Terminację włącz tylko wtedy, gdy płytka jest na końcu magistrali. Przy wyłączonym zasilaniu między H i L powinno być ok. 60 Ω.

## Wyjścia: domyślnie NC

Zamawiaj z `BOM-wyjscia-NC.csv`. Bez zasilania, podczas startu i po zaniku zasilania obwód jest zamknięty; program może go tylko otworzyć. Wariant NO to opcja.

| Plik | Część K1, K2 | Bez zasilania | Po włączeniu wyjścia |
|---|---|---|---|
| `BOM-wyjscia-NO.csv` | CPC1017N | obwód otwarty | zamknięty |
| `BOM-wyjscia-NC.csv` | CPC1117N | obwód zamknięty | otwarty |

Płytka jest ta sama. Można też zamówić jedno wyjście NO i drugie NC.

## Zamówienie ze zlutowanymi elementami (JLCPCB)

1. Na jlcpcb.com wgraj `produkcja/pelletcan-board-gerber.zip`: 2 warstwy, FR-4 1,6 mm, miedź 1 oz.
2. Włącz „PCB Assembly”, strona górna, i wgraj `BOM-wyjscia-NC.csv` oraz `CPL.csv`.
3. W podglądzie montażu sprawdź obrót i położenie układów, diod, USB-C i zacisku; biblioteka JLCPCB bywa obrócona inaczej niż KiCad.

Moduł **ESP32-C6-WROOM-1U-N4 (C19272929) był niedostępny w magazynie JLCPCB 26.12.2026**, podobnie -N8 (C18212191). Trzeba go najpierw zamówić przez „Global Sourcing Parts”, a montaż dopiero, gdy dotrze do ich magazynu. Pozostałe części były dostępne, w tym zacisk (ok. 230 szt.) i przekaźniki NO (ok. 10 000 szt.) i NC (ok. 450 szt.).
Wersja modułu bez „U” ma antenę na płytce i nie ma złącza U.FL.

## Pierwsze uruchomienie

1. Bez kotła: omomierzem sprawdź brak zwarcia 5V–GND.
2. Podłącz USB: powinna świecić zielona dioda P.
3. Wgraj program przez USB. Jeśli nie wchodzi w tryb wgrywania: trzymaj BOOT, naciśnij RST, puść BOOT.
4. Podepnij antenę, sprawdź przełączanie WY1/WY2 miernikiem, dopiero potem podłącz kocioł.

## ESPHome

Dodatek: `esphome/PelletCAN_board.yaml` (opis użycia na początku pliku). Zastępuje MCP2515 kontrolerem CAN w ESP32-C6.

| GPIO | Funkcja | GPIO | Funkcja |
|---|---|---|---|
| 18 | CAN TX | 20 | LED STATUS |
| 19 | CAN RX | 21 | LED CAN |
| 22 | WY1 (1 = otwarty) | 12 / 13 | USB D− / D+ |
| 23 | WY2 (1 = otwarty) | 9 | BOOT |

## Co sprawdzono

- schemat, opis i płytka mają identyczne połączenia (36 sieci, 140 węzłów), brak niepołączonych pól,
- kontrola reguł płytki (KiCad 7 DRC): bez zwarć i naruszeń odstępów; zostały ostrzeżenia o opisach przy krawędzi, końcówce ścieżki 0,02 mm i braku bibliotek w środowisku,
- wymiary zacisku, wyprowadzenia przekaźników, PESD1CAN i przełącznika DIP porównano z kartami producentów,
- pliki Gerber odczytano drugim programem,
- `esphome config` przechodzi.

Nie sprawdzono: działania na sprzęcie, kompilacji firmware do końca, reguł ERC schematu, zakłóceń (EMC).

## Pliki źródłowe

`pelletcan-board.kicad_*` otwiera KiCad 7 lub nowszy. Skrypty w `gen/` uruchamia się z tego katalogu (wymagany katalog `build/`, przy trasowaniu także `FREEROUTING=/ścieżka/freerouting-1.9.0.jar`).
Pole lutownicze modułu ESP32-C6: biblioteka Espressif, CC-BY-SA 4.0 z wyjątkiem dla projektów.
