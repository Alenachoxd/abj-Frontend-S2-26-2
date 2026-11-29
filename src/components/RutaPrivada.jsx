import { Navigate, useLocation } from 'react-router-dom';

// Envuelve las vistas que exigen sesión. Sin usuario, manda al login recordando la
// dirección pedida, para volver a ella después de iniciar sesión.
function RutaPrivada({ usuario, children }) {
  const { pathname } = useLocation();

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: pathname }} />;
  }

  return children;
}

export default RutaPrivada;
