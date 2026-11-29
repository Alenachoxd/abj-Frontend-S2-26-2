import { Navigate, useLocation } from 'react-router-dom';

// Envuelve el panel de administración. Sin sesión manda al login; con sesión pero sin el
// rol de administrador niega el acceso en el cliente, igual que lo niega el servidor.
function RutaAdministrador({ usuario, children }) {
  const { pathname } = useLocation();

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: pathname }} />;
  }

  if (usuario.rol !== 'administrador') {
    return (
      <div className="admin">
        <h1>Acceso denegado</h1>
        <p className="aviso">Esta sección es solo para administradores.</p>
      </div>
    );
  }

  return children;
}

export default RutaAdministrador;
