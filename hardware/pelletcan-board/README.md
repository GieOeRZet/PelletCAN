# PelletCAN v1.0 – płytka ESP32-C6 + CAN + 2 wyjścia NC

**Status: prototyp, jeszcze niewykonany ani nieuruchomiony.** Zamów najpierw 5 sztuk, najlepiej po sprawdzeniu projektu przez elektronika.

68 × 48 mm, 2 warstwy, elementy po jednej stronie, otwory M2,5.

| Funkcja | Rozwiązanie |
|---|---|
| ESP32, Wi-Fi, Bluetooth | ESP32-C6-WROOM-1U-N4 (4 MB flash, Wi-Fi 2,4 GHz, BLE), zamiennie -N8 |
| Antena | złącze U.FL na module; potrzebny przewód U.FL–SMA i antena 2,4 GHz |
| CAN | kontroler w ESP32-C6 + SN65HVD230 (CAN 2.0A/B; 125 kbit/s, do 500 kbit/s bez zmian) |
| Terminacja | SW3 „CAN 120R”: ON = rezystor 120 Ω dołączony |
| Zasilanie | 5 V z zacisku J2 albo USB-C; diody nie pozwalają, by jedno źródło zasilało drugie |
| Wyjścia WY1, WY2 | przekaźniki, styk NC: bez zasilania obwód zamknięty |

## Zaciski śrubowe (raster 5,08 mm)

- **J2:** `5V`, `GND`, `H` (CAN H), `L` (CAN L)
- **J4:** dwa zaciski `WY1 NC` i dwa `WY2 NC`; biegunowość dowolna. **Maks. 30 V DC / 1 A. Nie podłączać 230 V.**

GND musi być połączone z masą sterowanego urządzenia także przy zasilaniu z USB.
Nie ma izolacji galwanicznej: gdy płytka jest podłączona do kotła, przez USB łącz ją z laptopem na baterii albo wgrywaj przez Wi-Fi.
Terminację włącz tylko wtedy, gdy płytka jest na końcu magistrali. Przy wyłączonym zasilaniu między H i L powinno być ok. 60 Ω.

## Zamówienie

Pliki są w `produkcja/`: `pelletcan-board-gerber.zip` (płytka), `BOM.csv` (elementy), `CPL.csv` (położenia do montażu).
Ustawienia: 2 warstwy, FR-4 1,6 mm, miedź 35 µm (1 oz), min. ścieżka i odstęp 0,15 mm, min. otwór 0,3 mm.

Przed zapłaceniem sprawdź:
1. dostępność modułu ESP32-C6-WROOM-**1U** (z „U”; wersja bez U ma antenę na płytce i nie ma złącza),
2. obrót układów, diod i USB w podglądzie montażu; punkt odniesienia obrotu bywa inny niż w KiCad,
3. zgodność obudowy zacisków, przełącznika DIP i USB-C z polami na płytce.

Numery LCSC wpisano tylko tam, gdzie je potwierdzono. J3 (złącze serwisowe) jest opcjonalne i nie wchodzi w skład montażu.

## Pierwsze uruchomienie

1. Bez kotła: omomierzem sprawdź brak zwarcia 5V–GND i 3V3–GND oraz to, że WY1 i WY2 są zwarte.
2. Podłącz USB: na J3 ma być 3,3 V między `3V3` i `GND`, świeci PWR.
3. Wgraj program przez USB. Jeśli nie wchodzi w tryb wgrywania: trzymaj BOOT, naciśnij RESET, puść BOOT.
4. Podepnij antenę, sprawdź przełączanie WY1/WY2 miernikiem, dopiero potem podłącz kocioł.

## ESPHome

Dodatek: `esphome/PelletCAN_board.yaml` (opis użycia na początku pliku). Zastępuje MCP2515 kontrolerem CAN w ESP32-C6.

| GPIO | Funkcja | GPIO | Funkcja |
|---|---|---|---|
| 18 | CAN TX | 20 | LED STATUS |
| 19 | CAN RX | 21 | LED CAN |
| 22 | WY1 (1 = rozwarte) | 12 / 13 | USB D− / D+ |
| 23 | WY2 (1 = rozwarte) | 9 | BOOT |

## Co sprawdzono

- schemat, opis i płytka mają identyczne połączenia (34 sieci, 146 węzłów), brak niepołączonych pól,
- kontrola reguł płytki (KiCad 7 DRC): bez zwarć i naruszeń odstępów; pozostały ostrzeżenia o opisach, dwóch końcówkach ścieżek i braku bibliotek w środowisku,
- pliki Gerber odczytano drugim programem,
- `esphome config` przechodzi, kod C++ się generuje.

Nie sprawdzono: działania na sprzęcie, kompilacji firmware do końca, reguł ERC schematu, zakłóceń (EMC).
Wyprowadzenia części układów (AP2112K, PESD1CAN, AO3400A, G6K) nie były porównane z kartami katalogowymi producentów – zrób to przed zamówieniem.

## Pliki źródłowe

`pelletcan-board.kicad_*` otwiera KiCad 7 lub nowszy. Skrypty w `gen/` uruchamia się z tego katalogu (wymagany katalog `build/`, przy trasowaniu także `FREEROUTING=/ścieżka/freerouting-1.9.0.jar`).
Pole lutownicze modułu ESP32-C6: biblioteka Espressif, CC-BY-SA 4.0 z wyjątkiem dla projektów.
