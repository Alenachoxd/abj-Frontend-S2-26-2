import { useEffect, useState } from 'react';

const aMilisegundos = (fecha) => (fecha ? new Date(fecha).getTime() : null);

// Segundos que faltan para `fecha` (null si no hay fecha). Se actualiza cada segundo,
// así que conviene usarlo solo en componentes chicos como el reloj.
export function useSegundosHasta(fecha) {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const intervalo = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(intervalo);
  }, []);
  const objetivo = aMilisegundos(fecha);
  if (objetivo === null) return null;
  return Math.max(0, Math.ceil((objetivo - ahora) / 1000));
}

// true cuando ya se llegó a `fecha` (o si no hay fecha). A diferencia de useSegundosHasta,
// vuelve a dibujar el componente una sola vez: justo al llegar a ese momento.
export function useMomentoAlcanzado(fecha) {
  const [ahora, setAhora] = useState(() => Date.now());
  const objetivo = aMilisegundos(fecha);
  useEffect(() => {
    if (objetivo === null) return undefined;
    const espera = setTimeout(() => setAhora(Date.now()), Math.max(0, objetivo - Date.now()) + 50);
    return () => clearTimeout(espera);
  }, [objetivo]);
  return objetivo === null || ahora >= objetivo;
}

// 125 -> "2:05"
export const formatearTiempo = (segundos) => `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
