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
'U3':('U','AP2112K-3.3','AP2112K-3.3TRG1','Package_TO_SOT_SMD:SOT-23-5',{'1':P5,'2':G,'3':P5,'5':V3},(27.5,27,0),'Stabilizator LDO 3,3 V 600 mA'),
'U4':('U','USBLC6-2SC6','USBLC6-2SC6','Package_TO_SOT_SMD:SOT-23-6',{'1':'USB_DP','2':G,'3':'USB_DN','4':'USB_DN','5':'VBUS','6':'USB_DP'},(11.6,17,180),'Ochrona ESD linii USB'),
'J1':('J','USB-C','TYPE-C-31-M-12','Connector_USB:USB_C_Receptacle_HRO_TYPE-C-31-M-12',
  {'A1':G,'A12':G,'B1':G,'B12':G,'S1':G,'A4':'VBUS','A9':'VBUS','B4':'VBUS','B9':'VBUS','A5':'CC1','B5':'CC2','A6':'USB_DP','B6':'USB_DP','A7':'USB_DN','B7':'USB_DN'},
  (3.65,17,270),'USB-C: zasilanie i programowanie'),
'J2':('J','5V GND H L','zacisk srubowy 4-pin raster 5,08 mm (KF128-5.08-4P / MKDS 1,5/4-5,08)','TerminalBlock_Phoenix:TerminalBlock_Phoenix_MKDS-1,5-4-5.08_1x04_P5.08mm_Horizontal',
  {'1':'VEXT','2':G,'3':'CANH','4':'CANL'},(57,22.25,90),'Zacisk do sterowanego urzadzenia'),
'J3':('J','UART/serwis','goldpin 1x6 2,54 mm (nie montowac)','Connector_PinHeader_2.54mm:PinHeader_1x06_P2.54mm_Vertical',
  {'1':V3,'2':G,'3':'TXD0','4':'RXD0','5':'EN','6':'IO9'},(17.5,31.8,90),'Zlacze serwisowe, opcjonalne'),
'SW1':('SW','RESET','TS-1187A-B-A-B','Button_Switch_SMD:SW_Push_1P1T_XKB_TS-1187A',{'1':'EN','2':G},(10.4,4.6,0),'Przycisk reset'),
'SW2':('SW','BOOT','TS-1187A-B-A-B','Button_Switch_SMD:SW_Push_1P1T_XKB_TS-1187A',{'1':'IO9','2':G},(10.4,29.4,0),'Przycisk wgrywania'),
'SW3':('SW','TERMINACJA','DIP switch 1-poz. THT, raster 2,54, rozstaw 7,62 mm','Button_Switch_THT:SW_DIP_SPSTx01_Slide_9.78x4.72mm_W7.62mm_P2.54mm',{'1':'CANH','2':'TERM'},(41,4.4,0),'Zalacza rezystor 120 R na CAN'),
'F1':('F','PTC 0,75 A','1206L075THYR','Fuse:Fuse_1206_3216Metric',{'1':'VEXT','2':'VEXT_F'},(52,27.6,0),'Bezpiecznik polimerowy zasilania z zacisku'),
'D1':('D','SS34','SS34 (SMA)','Diode_SMD:D_SMA',{'1':P5,'2':'VBUS'},(18.4,26.6,180),'Dioda OR zasilania z USB'),
'D2':('D','SS34','SS34 (SMA)','Diode_SMD:D_SMA',{'1':P5,'2':'VEXT_F'},(42,28,0),'Dioda OR zasilania z zacisku, ochrona przed odwrotna polaryzacja'),
'D3':('DZ','SMF5.0A','SMF5.0A','Diode_SMD:D_SMF',{'1':'VEXT_F','2':G},(49.4,31.4,0),'Dioda TVS na wejsciu 5 V'),
'D4':('U','PESD1CAN','PESD1CAN','Package_TO_SOT_SMD:SOT-23',{'1':'CANH','2':'CANL','3':G},(50,14.6,0),'Ochrona ESD/TVS linii CAN'),
'D5':('LED','PWR zielona','LED 0603 zielona','LED_SMD:LED_0603_1608Metric',{'1':G,'2':'LA_PWR'},(37.5,20.2,0),'Zasilanie 3,3 V'),
'D6':('LED','STATUS niebieska','LED 0603 niebieska','LED_SMD:LED_0603_1608Metric',{'1':G,'2':'LA_ST'},(37.5,22.4,0),'Stan (GPIO20)'),
'D7':('LED','CAN zolta','LED 0603 zolta','LED_SMD:LED_0603_1608Metric',{'1':G,'2':'LA_CAN'},(37.5,24.6,0),'Ruch CAN (GPIO21)'),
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
'C4':C('10u',P5,G,(23.6,27.6,90),'Wejscie LDO','10uF 25V X5R 0805',C08),
'C5':C('22u',V3,G,(31.6,27.4,90),'Wyjscie LDO','22uF 10V X5R 0805',C08),
'C6':C('100n',V3,G,(38.2,14.2,90),'Zasilanie U2','100nF 16V X7R 0603'),
'C7':C('10u',P5,G,(35.6,28.6,90),'Bufor 5 V','10uF 25V X5R 0805',C08),
'C8':C('1u',V3,G,(38.2,17.4,90),'Zasilanie U2','1uF 10V X5R 0603'),
'K1':('U','G6K-2F-Y DC5','Omron G6K-2F-Y-TR DC5','Relay_SMD:Relay_DPDT_Omron_G6K-2F-Y',{'1':P5,'8':'RL1_D','3':'WY1_COM','2':'WY1_NC'},(21,40,0),'Przekaznik 1, uzyty styk NC (COM=3, NC=2), maks. 30 V DC 1 A'),
'K2':('U','G6K-2F-Y DC5','Omron G6K-2F-Y-TR DC5','Relay_SMD:Relay_DPDT_Omron_G6K-2F-Y',{'1':P5,'8':'RL2_D','3':'WY2_COM','2':'WY2_NC'},(35,40,0),'Przekaznik 2, uzyty styk NC (COM=3, NC=2), maks. 30 V DC 1 A'),
'Q1':('U','AO3400A','AO3400A','Package_TO_SOT_SMD:SOT-23',{'1':'RL1','2':G,'3':'RL1_D'},(13.5,36.5,0),'Sterowanie przekaznika 1'),
'Q2':('U','AO3400A','AO3400A','Package_TO_SOT_SMD:SOT-23',{'1':'RL2','2':G,'3':'RL2_D'},(28,36.5,0),'Sterowanie przekaznika 2'),
'D8':('D','1N4148W','1N4148W SOD-123','Diode_SMD:D_SOD-123',{'1':P5,'2':'RL1_D'},(13.5,42.5,90),'Dioda gaszaca K1'),
'D9':('D','1N4148W','1N4148W SOD-123','Diode_SMD:D_SOD-123',{'1':P5,'2':'RL2_D'},(28,42.5,90),'Dioda gaszaca K2'),
'R12':R('10k','RL1',G,(13.5,39.2,0),'Przekaznik 1 wylaczony podczas startu'),
'R13':R('10k','RL2',G,(28,39.2,0),'Przekaznik 2 wylaczony podczas startu'),
'J4':('J','WY1 WY2','zacisk srubowy 4-pin raster 5,08 mm (KF128-5.08-4P / MKDS 1,5/4-5,08)','TerminalBlock_Phoenix:TerminalBlock_Phoenix_MKDS-1,5-4-5.08_1x04_P5.08mm_Horizontal',{'1':'WY1_COM','2':'WY1_NC','3':'WY2_COM','4':'WY2_NC'},(41,42.9,0),'Dwa styki bezpotencjalowe NC'),
}
# korekta polozen kondensatorow przy module
def mv(r,p): t=list(PARTS[r]); t[5]=p; PARTS[r]=tuple(t)
mv('U1',(27,11.5,0))
for r in PARTS:
    x,y,a=PARTS[r][5]
    if x>36: mv(r,(x+2,y,a))
mv('R8',(52.6,8.8,180)); mv('R7',(43,8.8,0)); mv('D4',(52.2,14.2,0))
mv('C1',(15.7,3.9,90)); mv('C2',(15.7,7.4,90)); mv('R3',(11.4,9.2,180)); mv('C3',(7.4,9.2,180))
mv('C6',(38.9,14.2,90)); mv('C8',(38.9,17.4,90)); mv('R6',(38.9,10.8,90))
mv('D5',(40.6,20.2,0)); mv('D6',(40.6,22.4,0)); mv('D7',(40.6,24.6,0))
mv('J2',(63,24.62,90)); [mv(r,(44.4,y,180)) for r,y in(('R9',20.2),('R10',22.4),('R11',24.6))]; mv('R4',(14.6,24,0)); mv('R5',(27.6,23.2,0))
BOARD=(68,48)
HOLES=[(3.2,3.2),(64.8,3.2),(3.2,44.8),(64.8,44.8)]
PINNAMES={
'U1':{'1':'GND','2':'3V3','3':'EN','4':'IO4','5':'IO5','6':'IO6','7':'IO7','8':'IO0','9':'IO1','10':'IO8','11':'IO10','12':'IO11','13':'IO12/USB_D-','14':'IO13/USB_D+',
 '15':'IO9','16':'IO18','17':'IO19','18':'IO20','19':'IO21','20':'IO22','21':'IO23','22':'NC','23':'IO15','24':'RXD0/IO17','25':'TXD0/IO16','26':'IO3','27':'IO2','28':'GND','29':'EPAD GND'},
'U2':{'1':'D (TXD)','2':'GND','3':'VCC','4':'R (RXD)','5':'Vref','6':'CANL','7':'CANH','8':'RS'},
'U3':{'1':'VIN','2':'GND','3':'EN','4':'NC','5':'VOUT'},
'U4':{'1':'IO1','2':'GND','3':'IO2','4':'IO2','5':'VBUS','6':'IO1'},
'J1':{p:p for p in 'A1 A4 A5 A6 A7 A8 A9 A12 B1 B4 B5 B6 B7 B8 B9 B12 S1'.split()},
'J2':{'1':'5V','2':'GND','3':'CAN H','4':'CAN L'},
'J3':{'1':'3V3','2':'GND','3':'TXD','4':'RXD','5':'EN','6':'BOOT'},
'K1':{'1':'cewka +','2':'NC1','3':'COM1','4':'NO1','5':'NO2','6':'COM2','7':'NC2','8':'cewka -'},
'K2':{'1':'cewka +','2':'NC1','3':'COM1','4':'NO1','5':'NO2','6':'COM2','7':'NC2','8':'cewka -'},
'Q1':{'1':'G','2':'S','3':'D'},'Q2':{'1':'G','2':'S','3':'D'},'J4':{'1':'WY1 COM','2':'WY1 NC','3':'WY2 COM','4':'WY2 NC'},
'D4':{'1':'K1','2':'K2','3':'GND'}}
for r,t in PARTS.items():
    if r not in PINNAMES: PINNAMES[r]={'1':{'D':'K','DZ':'K','LED':'K'}.get(t[0],'1'),'2':{'D':'A','DZ':'A','LED':'A'}.get(t[0],'2')}
