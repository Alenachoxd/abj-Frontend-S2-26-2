import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styles from './Auth.module.css';

function Signup({ onRegistro, onLogin }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nombre_usuario: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [touched, setTouched] = useState({
    nombre_usuario: false,
    email: false,
    password: false,
    confirmPassword: false,
  });

  const [errors, setErrors] = useState({});

  const [generalError, setGeneralError] = useState('');

  function validarCampo(campo, valor, estadoCompleto = formData) {
    let error = '';

    switch (campo) {
      case 'nombre_usuario':
        if (!valor.trim()) {
          error = 'El nombre de usuario es obligatorio.';
        } else if (valor.trim().length < 3) {
          error = 'Debe tener al menos 3 caracteres.';
        }
        break;

      case 'email':
        if (!valor.trim()) {
          error = 'El correo electrónico es obligatorio.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim())) {
          error = 'Ingresa un formato de correo válido (ej. usuario@uc.cl).';
        }
        break;

      case 'password':
        if (!valor) {
          error = 'La contraseña es obligatoria.';
        } else if (valor.length < 6) {
          error = 'La contraseña debe tener al menos 6 caracteres.';
        }
        break;

      case 'confirmPassword':
        if (!valor) {
          error = 'Debes confirmar tu contraseña.';
        } else if (valor !== estadoCompleto.password) {
          error = 'Las contraseñas no coinciden.';
        }
        break;

      default:
        break;
    }

    return error;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    const updatedForm = { ...formData, [name]: value };
    setFormData(updatedForm);

    if (generalError) {
      setGeneralError('');
    }

    const campoError = validarCampo(name, value, updatedForm);

    setErrors((prev) => {
      const actualizados = { ...prev, [name]: campoError };

      if (name === 'password' && touched.confirmPassword) {
        actualizados.confirmPassword = validarCampo(
          'confirmPassword',
          updatedForm.confirmPassword,
          updatedForm,
        );
      }

      return actualizados;
    });
  }

  function handleBlur(e) {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));

    const campoError = validarCampo(name, value, formData);
    setErrors((prev) => ({ ...prev, [name]: campoError }));
  }

  function getFieldStatusClass(campo) {
    const baseClass = styles.input;
    if (!touched[campo]) return baseClass;

    return errors[campo]
      ? `${baseClass} ${styles.inputError}`
      : `${baseClass} ${styles.inputValid}`;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const nuevosErrores = {
      nombre_usuario: validarCampo('nombre_usuario', formData.nombre_usuario, formData),
      email: validarCampo('email', formData.email, formData),
      password: validarCampo('password', formData.password, formData),
      confirmPassword: validarCampo('confirmPassword', formData.confirmPassword, formData),
    };

    setTouched({
      nombre_usuario: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    setErrors(nuevosErrores);

    const tieneErrores = Object.values(nuevosErrores).some((err) => Boolean(err));
    if (tieneErrores) return;

    // El rol lo asigna el servidor; confirmPassword se envía para que también lo valide
    const nuevoUsuario = {
      nombre_usuario: formData.nombre_usuario.trim(),
      email: formData.email.trim(),
      password: formData.password,
      confirmPassword: formData.confirmPassword,
    };

    const registrar = onRegistro || onLogin;
    try {
      await registrar(nuevoUsuario);
      navigate('/');
    } catch (error) {
      setGeneralError(error.message);
    }
  }

  return (
    <main className={styles.authContainer}>
      <article className={styles.authCard}>
        <header className={styles.authHeader}>
          <h1 className={styles.authTitle}>Conecta Europa</h1>
          <p className={styles.authSubtitle}>Registro de Nuevo Operador Comercial</p>
        </header>

        <form className={styles.authForm} onSubmit={handleSubmit} noValidate>
          {generalError && (
            <span role="alert" className={styles.errorMessage}>
              {generalError}
            </span>
          )}

          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Credenciales de Identidad</legend>

            <p className={styles.fieldGroup}>
              <label htmlFor="nombre_usuario" className={styles.label}>
                Nombre de usuario
              </label>
              <input
                id="nombre_usuario"
                name="nombre_usuario"
                type="text"
                autoComplete="username"
                value={formData.nombre_usuario}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldStatusClass('nombre_usuario')}
                placeholder="ej. comandante_26"
                aria-invalid={touched.nombre_usuario && Boolean(errors.nombre_usuario)}
                aria-describedby={
                  touched.nombre_usuario && errors.nombre_usuario ? 'error-nombre_usuario' : undefined
                }
              />
              {touched.nombre_usuario && errors.nombre_usuario && (
                <span id="error-nombre_usuario" role="alert" className={styles.errorMessage}>
                  {errors.nombre_usuario}
                </span>
              )}
            </p>

            <p className={styles.fieldGroup}>
              <label htmlFor="email" className={styles.label}>
                Correo electrónico
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldStatusClass('email')}
                placeholder="operador@conecta-europa.eu"
                aria-invalid={touched.email && Boolean(errors.email)}
                aria-describedby={
                  touched.email && errors.email ? 'error-email' : undefined
                }
              />
              {touched.email && errors.email && (
                <span id="error-email" role="alert" className={styles.errorMessage}>
                  {errors.email}
                </span>
              )}
            </p>
          </fieldset>

          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Seguridad y Acceso</legend>

            <p className={styles.fieldGroup}>
              <label htmlFor="password" className={styles.label}>
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldStatusClass('password')}
                placeholder="Mínimo 6 caracteres"
                aria-invalid={touched.password && Boolean(errors.password)}
                aria-describedby={
                  touched.password && errors.password ? 'error-password' : undefined
                }
              />
              {touched.password && errors.password && (
                <span id="error-password" role="alert" className={styles.errorMessage}>
                  {errors.password}
                </span>
              )}
            </p>

            <p className={styles.fieldGroup}>
              <label htmlFor="confirmPassword" className={styles.label}>
                Confirmar contraseña
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldStatusClass('confirmPassword')}
                placeholder="Repite la contraseña"
                aria-invalid={touched.confirmPassword && Boolean(errors.confirmPassword)}
                aria-describedby={
                  touched.confirmPassword && errors.confirmPassword
                    ? 'error-confirmPassword'
                    : undefined
                }
              />
              {touched.confirmPassword && errors.confirmPassword && (
                <span id="error-confirmPassword" role="alert" className={styles.errorMessage}>
                  {errors.confirmPassword}
                </span>
              )}
            </p>
          </fieldset>

          <button type="submit" className={styles.vibrantButton}>
            Completar Registro
          </button>

          <footer className={styles.formFooter}>
            <p className={styles.switchText}>
              ¿Ya posees credenciales activas?
              {' '}
              <Link to="/login" className={styles.linkButton}>
                Iniciar Sesión
              </Link>
            </p>
          </footer>
        </form>
      </article>
    </main>
  );
}

export default Signup;
