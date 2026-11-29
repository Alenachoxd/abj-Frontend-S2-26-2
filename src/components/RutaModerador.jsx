import { Navigate, useLocation } from 'react-router-dom';

const ROLES_PERMITIDOS = ['moderador', 'administrador'];

// Envuelve el panel de moderación. Sin sesión manda al login; un jugador común no entra,
// igual que el servidor se lo niega con un 403.
function RutaModerador({ usuario, children }) {
  const { pathname } = useLocation();

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: pathname }} />;
  }

  if (!ROLES_PERMITIDOS.includes(usuario.rol)) {
    return (
      <div className="admin">
        <h1>Acceso denegado</h1>
        <p className="aviso">Esta sección es solo para moderadores y administradores.</p>
      </div>
    );
  }

  return children;
}

export default RutaModerador;
