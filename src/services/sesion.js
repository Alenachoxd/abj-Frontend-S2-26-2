// Sesión del usuario guardada en localStorage, para que sobreviva a una recarga de la
// página. Se guarda el usuario junto al JWT que emitió el backend al registrarse o
// iniciar sesión; el token viaja después en cada petición HTTP y en el handshake del socket.

const CLAVE = 'conecta-europa:sesion';

// Fecha de expiración (en ms) que trae el payload del JWT, o null si no se puede leer
function expiracionDelToken(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload));
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE);
}

export function guardarSesion(usuario, token) {
  localStorage.setItem(CLAVE, JSON.stringify({ usuario, token }));
}

// Devuelve { usuario, token } si hay una sesión guardada y su token no ha vencido
export function leerSesion() {
  let sesion;
  try {
    sesion = JSON.parse(localStorage.getItem(CLAVE));
  } catch {
    sesion = null;
  }

  if (!sesion?.usuario || !sesion?.token) return null;

  const expira = expiracionDelToken(sesion.token);
  if (expira !== null && expira <= Date.now()) {
    borrarSesion();
    return null;
  }
  return sesion;
}

export const obtenerToken = () => leerSesion()?.token ?? null;
