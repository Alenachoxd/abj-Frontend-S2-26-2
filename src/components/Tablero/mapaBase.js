// Elementos decorativos fijos del tablero (no forman parte del estado del juego).
// Coordenadas tomadas del diseño "Tablero Conecta Europa" (Claude Design).

// Siluetas de tierra firme, en coordenadas sin estirar (se dibujan con scale(ESCALA_X 1))
export const TIERRA = [
  'M 238 742 L 300 700 L 368 676 L 440 652 L 510 626 L 575 600 L 640 566 L 700 528 L 760 486 L 820 438 L 884 424 L 948 404 L 1010 378 L 1060 344 L 1096 300 L 1112 246 L 1128 196 L 1150 150 L 1162 96 L 1196 44 L 1236 0 L 2372 0 L 2372 1548 L 2240 1560 L 2140 1520 L 2050 1498 L 1962 1520 L 1888 1552 L 1820 1512 L 1776 1444 L 1790 1392 L 1806 1330 L 1822 1272 L 1770 1290 L 1712 1318 L 1652 1348 L 1608 1378 L 1584 1428 L 1546 1478 L 1500 1496 L 1470 1462 L 1494 1408 L 1462 1360 L 1436 1300 L 1428 1236 L 1444 1168 L 1420 1104 L 1382 1054 L 1332 1008 L 1288 964 L 1236 922 L 1196 904 L 1160 916 L 1146 956 L 1210 1024 L 1258 1080 L 1312 1152 L 1368 1216 L 1430 1306 L 1382 1312 L 1352 1260 L 1320 1302 L 1290 1338 L 1240 1292 L 1200 1242 L 1180 1226 L 1140 1170 L 1122 1104 L 1098 1052 L 1052 1020 L 996 1016 L 938 1030 L 884 1064 L 860 1140 L 800 1164 L 740 1176 L 682 1180 L 620 1184 L 566 1206 L 516 1180 L 472 1140 L 430 1100 L 372 1042 L 318 988 L 272 930 L 238 866 L 222 800 Z',
  'M 64 1252 L 120 1200 L 200 1172 L 290 1152 L 380 1140 L 452 1132 L 516 1172 L 556 1246 L 562 1318 L 534 1388 L 486 1440 L 420 1478 L 340 1504 L 256 1508 L 176 1486 L 110 1436 L 58 1362 L 36 1300 Z',
  'M 318 40 L 392 52 L 438 100 L 424 152 L 452 182 L 500 214 L 548 258 L 588 314 L 620 378 L 648 442 L 656 494 L 628 532 L 570 548 L 516 528 L 472 478 L 438 414 L 400 346 L 366 282 L 334 214 L 306 142 L 300 84 Z',
  'M 88 268 L 150 238 L 218 246 L 256 296 L 262 368 L 240 436 L 196 478 L 134 482 L 86 442 L 60 376 L 62 310 Z',
  'M 200 1591 L 360 1552 L 520 1524 L 700 1502 L 880 1500 L 1040 1526 L 1140 1560 L 1180 1591 Z',
  'M 1228 1466 L 1310 1454 L 1372 1500 L 1350 1552 L 1272 1566 L 1218 1522 Z',
  'M 1084 1284 L 1132 1278 L 1146 1352 L 1130 1408 L 1094 1404 L 1078 1340 Z',
  'M 1082 1192 L 1126 1188 L 1136 1244 L 1112 1272 L 1084 1256 Z',
  'M 1548 1534 L 1636 1524 L 1698 1534 L 1700 1566 L 1600 1574 L 1544 1562 Z',
  'M 1912 1544 L 1972 1534 L 1990 1560 L 1930 1576 Z',
  'M 982 1384 L 1024 1374 L 1040 1400 L 1002 1412 Z',
];

// Mar Báltico y Mar Negro, recortados sobre la tierra
export const AGUAS_INTERIORES = [
  'M 1236 214 L 1300 168 L 1372 132 L 1444 124 L 1500 156 L 1548 204 L 1598 224 L 1660 214 L 1740 192 L 1830 176 L 1912 164 L 1948 192 L 1866 220 L 1780 244 L 1690 264 L 1630 290 L 1608 352 L 1576 398 L 1504 412 L 1428 406 L 1348 376 L 1284 326 L 1248 272 Z',
  'M 1846 1258 L 1878 1188 L 1934 1148 L 2000 1126 L 2070 1122 L 2126 1148 L 2152 1200 L 2148 1256 L 2110 1300 L 2040 1326 L 1962 1330 L 1898 1306 Z',
];

// Dimensiones del mapa interior (antes de escalarlo al marco de 1920x1080)
export const MAPA_ANCHO = 2955;
export const MAPA_ALTO = 1591;
export const MAPA_ESCALA = 0.615965;

// Líneas punteadas de la cuadrícula del terreno
export const GRILLA = [];
for (let x = 369; x < MAPA_ANCHO; x += 369) {
  GRILLA.push({
    x1: x, y1: 0, x2: x, y2: MAPA_ALTO,
  });
}
for (let y = 265; y < MAPA_ALTO; y += 265) {
  GRILLA.push({
    x1: 0, y1: y, x2: MAPA_ANCHO, y2: y,
  });
}

// Casillas 1-99 del marcador de puntaje que rodea el tablero:
// columna izquierda (1-20, de abajo hacia arriba), fila superior (21-50),
// columna derecha (51-69) y fila inferior (70-99, de derecha a izquierda)
const PASO_HORIZONTAL = (1839.7 - 80.3) / 29;
const PASO_VERTICAL = (1004.2 - 75.8) / 18;
const redondear = (v) => Math.round(v * 10) / 10;

export const CASILLAS_PUNTAJE = Array.from({ length: 99 }, (_, i) => {
  const n = i + 1;
  let x;
  let y;
  if (n <= 20) {
    x = 25;
    y = 1005.5 - ((n - 1) * 49);
  } else if (n <= 50) {
    x = 80.3 + ((n - 21) * PASO_HORIZONTAL);
    y = 25;
  } else if (n <= 69) {
    x = 1895;
    y = 75.8 + ((n - 51) * PASO_VERTICAL);
  } else {
    x = 1839.7 - ((n - 70) * PASO_HORIZONTAL);
    y = 1055;
  }
  return {
    numero: n, x: redondear(x), y: redondear(y), destacada: n % 10 === 0,
  };
});
