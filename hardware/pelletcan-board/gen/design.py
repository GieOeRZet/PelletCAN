"""Wspolny opis plytki PelletCAN: elementy, piny, sieci, polozenia. Uzywane przez gen_sch.py i gen_pcb.py."""
# ref: (rodzaj symbolu, wartosc, MPN, biblioteka:obudowa, {pad: siec}, (x, y, obrot), opis)
P5='+5V'; V3='+3V3'; G='GND'
C06='Capacitor_SMD:C_0603_1608Metric'; C08='Capacitor_SMD:C_0805_2012Metric'; R06='Resistor_SMD:R_0603_1608Metric'
def R(v,a,b,pos,d,mpn='',fp=R06): return ('R',v,mpn or f'rezystor {v} 1% 0603',fp,{'1':a,'2':b},pos,d)
def C(v,a,b,pos,d,mpn,fp=C06): return ('C',v,mpn,fp,{'1':a,'2':b},pos,d)
PARTS={
'U1':('U','ESP32-C6-WROOM-1U-N4','ESP32-C6-WROOM-1U-N4 (zamiennik: -N8)','PelletCAN:ESP32-C6-WROOM-1U',
  {'1':G,'2':V3,'3':'EN','10':'IO8','13':'USB_DN','14':'USB_DP','15':'IO9','16':'CAN_TX','17':'CAN_RX','18':'LED_ST','19':'LED_CAN','20':'RL1','21':'RL2',
   '24':'RXD0','25':'TXD0','28':G,'29':G},(25.5,11.5,0),'Modul ESP32-C6: Wi-Fi 6 2,4 GHz, BLE 5, 4 MB flash, zlacze U.FL'),
'U2':('U','SN65HVD230DR','SN65HVD230DR','Package_SO:SOIC-8_3.9x4.9mm_P1.27mm',
  {'1':'CAN_TX','2':G,'3':V3,'4':'CAN_RX','6':'CANL','7':'CANH','8':'CAN_RS'},(42.6,14,0),'Transceiver CAN 3,3 V, ISO 11898-2'),
'U4':('U','USBLC6-2SC6','USBLC6-2SC6','Package_TO_SOT_SMD:SOT-23-6',{'1':'USB_DP','2':G,'3':'USB_DN','4':'USB_DN','5':'VBUS','6':'USB_DP'},(11.6,17,180),'Ochrona ESD linii USB'),
'J1':('J','USB-C','TYPE-C-31-M-12','Connector_USB:USB_C_Receptacle_HRO_TYPE-C-31-M-12',
  {'A1':G,'A12':G,'B1':G,'B12':G,'S1':G,'A4':'VBUS','A9':'VBUS','B4':'VBUS','B9':'VBUS','A5':'CC1','B5':'CC2','A6':'USB_DP','B6':'USB_DP','A7':'USB_DN','B7':'USB_DN'},
  (3.65,17,270),'USB-C: zasilanie i programowanie'),
'SW1':('SW','RESET','Omron B3U-1000P','Button_Switch_SMD:SW_SPST_B3U-1000P',{'1':'EN','2':G},(10.4,4.6,0),'Przycisk reset'),
'SW2':('SW','BOOT','Omron B3U-1000P','Button_Switch_SMD:SW_SPST_B3U-1000P',{'1':'IO9','2':G},(10.4,29.4,0),'Przycisk wgrywania'),
'SW3':('SW','TERMINACJA','XUNPU DS-1-R-T, DIP switch 1-poz. THT, rozstaw 7,62 mm','Button_Switch_THT:SW_DIP_SPSTx01_Slide_9.78x4.72mm_W7.62mm_P2.54mm',{'1':'CANH','2':'TERM'},(41,4.4,0),'Zalacza rezystor 120 R na CAN'),
'F1':('F','PTC 0,75 A','1206L075THYR','Fuse:Fuse_1206_3216Metric',{'1':'VEXT','2':'VEXT_F'},(52,27.6,0),'Bezpiecznik polimerowy zasilania z zacisku'),
'D1':('D','B5819W','B5819W SOD-123 (Schottky 40 V 1 A)','Diode_SMD:D_SOD-123',{'1':P5,'2':'VBUS'},(18.4,26.6,180),'Dioda OR zasilania z USB'),
'D2':('D','B5819W','B5819W SOD-123 (Schottky 40 V 1 A)','Diode_SMD:D_SOD-123',{'1':P5,'2':'VEXT_F'},(42,28,0),'Dioda OR zasilania z zacisku, ochrona przed odwrotna polaryzacja'),
'D3':('DZ','SMF5.0A','SMF5.0A','Diode_SMD:D_SMF',{'1':'VEXT_F','2':G},(49.4,31.4,0),'Dioda TVS na wejsciu 5 V'),
'D4':('U','PESD1CAN','PESD1CAN','Package_TO_SOT_SMD:SOT-23',{'1':'CANH','2':'CANL','3':G},(50,14.6,0),'Ochrona ESD/TVS linii CAN'),
'D5':('LED','PWR zielona','LED 0603 zielona KT-0603G','LED_SMD:LED_0603_1608Metric',{'1':G,'2':'LA_PWR'},(37.5,20.2,0),'Zasilanie 3,3 V'),
'D6':('LED','STATUS niebieska','LED 0603 niebieska KT-0603B','LED_SMD:LED_0603_1608Metric',{'1':G,'2':'LA_ST'},(37.5,22.4,0),'Stan (GPIO20)'),
'D7':('LED','CAN zolta','LED 0603 zolta KT-0603Y','LED_SMD:LED_0603_1608Metric',{'1':G,'2':'LA_CAN'},(37.5,24.6,0),'Ruch CAN (GPIO21)'),
'R1':R('5k1','CC1',G,(11.6,12.6,0),'CC USB-C'),
'R2':R('5k1','CC2',G,(11.6,21.6,0),'CC USB-C'),
'R3':R('10k','EN',V3,(12.6,9.2,180),'Podciaganie EN'),
'R4':R('10k','IO8',V3,(13.2,24.2,0),'IO8 = 1 (wymagane do wgrywania)'),
'R5':R('10k','IO9',V3,(26.4,23.2,0),'Podciaganie IO9 (BOOT)'),
'R6':R('10k','CAN_TX',V3,(38.2,9,90),'CAN w stanie recesywnym podczas startu'),
'R7':R('10k','CAN_RS',G,(47.6,9.8,0),'Nachylenie zboczy; 0R dla 1 Mbit/s'),
'R8':R('120R','TERM','CANL',(52.4,8.2,90),'Terminacja CAN','120R 1% 0,25 W 1206','Resistor_SMD:R_1206_3216Metric'),
'R9':R('1k',V3,'LA_PWR',(41.2,20.2,180),'LED PWR'),
'R10':R('1k','LED_ST','LA_ST',(41.2,22.4,180),'LED STATUS'),
'R11':R('1k','LED_CAN','LA_CAN',(41.2,24.6,180),'LED CAN'),
'C1':C('10u',V3,G,(20,23.6,0),'Zasilanie modulu','10uF 10V X5R 0805',C08),
'C2':C('100n',V3,G,(12.6,7.9-0.2+3.2,180),'Zasilanie modulu przy U1','100nF 16V X7R 0603'),
'C3':C('1u','EN',G,(16.6-3.9,0,0),'Reset przy starcie','1uF 10V X5R 0603'),
'C4':C('10u',P5,G,(23.6,27.6,90),'Wejscie przetwornicy','10uF 25V X5R 0805',C08),
'C6':C('100n',V3,G,(38.2,14.2,90),'Zasilanie U2','100nF 16V X7R 0603'),
'C8':C('1u',V3,G,(38.2,17.4,90),'Zasilanie U2','1uF 10V X5R 0603'),
'U3':('U','AP63203WU-7','AP63203WU-7','Package_TO_SOT_SMD:TSOT-23-6',{'1':V3,'2':P5,'3':P5,'4':G,'5':'SW','6':'BST'},(32,27.4,180),'Przetwornica impulsowa 3,3 V 2 A'),
'L1':('L','4u7','4,7 uH ekranowana 4x4x3 mm, np. FNR4030S4R7MT','Inductor_SMD:L_Changjiang_FNR4030S',{'1':'SW','2':V3},(27.4,27.4,0),'Dlawik przetwornicy'),
'C5':C('22u',V3,G,(23.4,25.4,90),'Wyjscie przetwornicy','22uF 10V X5R 0805',C08),
'C7':C('22u',V3,G,(23.4,29.2,270),'Wyjscie przetwornicy','22uF 10V X5R 0805',C08),
'C9':C('100n','SW','BST',(30.2,30.45,0),'Bootstrap przetwornicy','100nF 16V X7R 0603'),
'C10':C('220u',P5,G,(51.5,28.4,0),'Bufor energii na impulsy Wi-Fi','elektrolit SMD 220uF 16V 6,3x7,7 mm, RVT1C221M0607','Capacitor_SMD:CP_Elec_6.3x7.7'),
'K1':('U','CPC1117N','CPC1117N (NC, domyslnie); zamiennik NO: CPC1017N','Package_SO:SOP-4_3.8x4.1mm_P2.54mm',{'1':'K1_A','2':G,'3':'WY1_B','4':'WY1_A'},(18.3,33.2,0),'Przekaznik polprzewodnikowy wyjscia 1'),
'K2':('U','CPC1117N','CPC1117N (NC, domyslnie); zamiennik NO: CPC1017N','Package_SO:SOP-4_3.8x4.1mm_P2.54mm',{'1':'K2_A','2':G,'3':'WY2_B','4':'WY2_A'},(27.5,33.6,0),'Przekaznik polprzewodnikowy wyjscia 2'),
'R12':R('680R','RL1','K1_A',(18.6,29.8,0),'Prad diody K1, ok. 3 mA'),
'R13':R('680R','RL2','K2_A',(32.9,34,180),'Prad diody K2, ok. 3 mA'),
'J2':('J','WY1 WY1 WY2 WY2 5V GND H L H L','JILN JL212R-35010B01, zacisk sprezynowy 10 torow, raster 3,5 mm','PelletCAN:JL212R-350_1x10_P3.50mm',{'1':'WY1_A','2':'WY1_B','3':'WY2_A','4':'WY2_B','5':'VEXT','6':G,'7':'CANH','8':'CANL','9':'CANH','10':'CANL'},(13.35,42.6,0),'Wszystkie zaciski w jednym rzedzie'),
}
# korekta polozen kondensatorow przy module
def mv(r,p): t=list(PARTS[r]); t[5]=p; PARTS[r]=tuple(t)
POZ={'U1':(25,10.4,0),'J1':(3.65,12,270),'U4':(11.6,12,180),'R1':(11,9.2,0),'R2':(11.6,15.2,0),
'SW1':(9.4,2.9,0),'C2':(13.9,3.1,90),'C1':(13.8,6.4,90),'R3':(10.7,6,180),'C3':(7,5.85,180),'SW2':(4.6,20.2,0),'R4':(11.6,17,0),'R5':(11.6,18.7,180),
'D1':(11.5,21.1,180),'R12':(4.6,23,0),'R13':(12.4,23.1,0),'K1':(4.7,26.35,0),'K2':(12.4,26.35,0),'F1':(18,26.4,90),'D2':(22.4,24.6,180),'D3':(22.5,27.5,0),
'U3':(28.4,25.05,0),'C4':(28.4,27.9,0),'L1':(33,25.05,0),'C9':(28.6,22.2,180),'C5':(36.7,23.3,90),'C7':(36.7,26.8,270),
'U2':(42,13.5,0),'C6':(37.4,13.6,90),'C8':(37.4,16.9,90),'R6':(37.4,10.3,90),'R7':(42.4,9.8,180),'R8':(41.2,7.5,180),'SW3':(36.6,3.3,0),
'D5':(40.4,18.6,0),'R9':(43.6,18.6,180),'D6':(40.4,20.6,0),'R10':(43.6,20.6,180),'D7':(40.4,22.6,0),'R11':(43.6,22.6,180),
'D4':(41,26.9,180),'C10':(41,33.4,90),'J2':(3.3,32.4,0)}
assert set(POZ)==set(PARTS),set(POZ)^set(PARTS)
for r,q in POZ.items(): mv(r,q)
BOARD=(47,43)
HOLES=[(2.8,2.8),(44.2,40.2)]
PINNAMES={
'U1':{'1':'GND','2':'3V3','3':'EN','4':'IO4','5':'IO5','6':'IO6','7':'IO7','8':'IO0','9':'IO1','10':'IO8','11':'IO10','12':'IO11','13':'IO12/USB_D-','14':'IO13/USB_D+',
 '15':'IO9','16':'IO18','17':'IO19','18':'IO20','19':'IO21','20':'IO22','21':'IO23','22':'NC','23':'IO15','24':'RXD0/IO17','25':'TXD0/IO16','26':'IO3','27':'IO2','28':'GND','29':'EPAD GND'},
'U2':{'1':'D (TXD)','2':'GND','3':'VCC','4':'R (RXD)','5':'Vref','6':'CANL','7':'CANH','8':'RS'},
'U3':{'1':'FB','2':'EN','3':'VIN','4':'GND','5':'SW','6':'BST'},
'U4':{'1':'IO1','2':'GND','3':'IO2','4':'IO2','5':'VBUS','6':'IO1'},
'J1':{p:p for p in 'A1 A4 A5 A6 A7 A8 A9 A12 B1 B4 B5 B6 B7 B8 B9 B12 S1'.split()},
'J2':{'1':'WY1','2':'WY1','3':'WY2','4':'WY2','5':'5V','6':'GND','7':'CAN H','8':'CAN L','9':'CAN H','10':'CAN L'},
'K1':{'1':'LED+','2':'LED-','3':'S1','4':'S2'},'K2':{'1':'LED+','2':'LED-','3':'S1','4':'S2'},
'D4':{'1':'K1','2':'K2','3':'GND'}}
for r,t in PARTS.items():
    if r not in PINNAMES: PINNAMES[r]={'1':{'D':'K','DZ':'K','LED':'K'}.get(t[0],'1'),'2':{'D':'A','DZ':'A','LED':'A'}.get(t[0],'2')}
