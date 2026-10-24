import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import mockUsuarios from '../data/mockUsuarios.json'
import styles from './Auth.module.css'

function Login({ onLogin, usuarios = mockUsuarios }) {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    identificador: '',
    password: '',
  })

  const [touched, setTouched] = useState({
    identificador: false,
    password: false,
  })

  const [fieldErrors, setFieldErrors] = useState({})

  const [generalError, setGeneralError] = useState('')

  function validarCampo(campo, valor) {
    let error = ''

    if (campo === 'identificador') {
      if (!valor.trim()) {
        error = 'Ingresa tu usuario o correo electrónico.'
      }
    } else if (campo === 'password') {
      if (!valor) {
        error = 'La contraseña es obligatoria.'
      } else if (valor.length <= 5) {
        error = 'La contraseña debe tener más de 5 caracteres.'
      }
    }

    return error
  }

  function handleChange(e) {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (generalError) {
      setGeneralError('')
    }

    const error = validarCampo(name, value)
    setFieldErrors((prev) => ({ ...prev, [name]: error }))
  }

  function handleBlur(e) {
    const { name, value } = e.target
    setTouched((prev) => ({ ...prev, [name]: true }))

    const error = validarCampo(name, value)
    setFieldErrors((prev) => ({ ...prev, [name]: error }))
  }

  function getFieldStatusClass(campo) {
    if (generalError) return `${styles.input} ${styles.inputError}`
    if (!touched[campo]) return styles.input

    return fieldErrors[campo]
      ? `${styles.input} ${styles.inputError}`
      : `${styles.input} ${styles.inputValid}`
  }

  function handleSubmit(e) {
    e.preventDefault()

    const errIdentificador = validarCampo('identificador', formData.identificador)
    const errPassword = validarCampo('password', formData.password)

    setTouched({
      identificador: true,
      password: true,
    })

    setFieldErrors({
      identificador: errIdentificador,
      password: errPassword,
    })

    if (errIdentificador || errPassword) {
      return
    }

    const idLimpio = formData.identificador.trim().toLowerCase()
    const usuarioRegistrado = usuarios.find(
      (u) =>
        u.email.toLowerCase() === idLimpio ||
        u.nombre_usuario.toLowerCase() === idLimpio
    )

    const credencialesValidas =
      Boolean(usuarioRegistrado) && usuarioRegistrado.password === formData.password

    const loginExitoso =
      credencialesValidas && (onLogin ? onLogin(formData.identificador, formData.password) : true)

    if (loginExitoso) {
      navigate('/')
    } else {
      setGeneralError('Credenciales incorrectas')
    }
  }

  return (
    <main className={styles.authContainer}>
      <section className={styles.authCard}>
        <header className={styles.authHeader}>
          <h1 className={styles.authTitle}>Conecta Europa</h1>
          <p className={styles.authSubtitle}>Puesto de Mando - Inicio de Sesión</p>
        </header>

        <form className={styles.authForm} onSubmit={handleSubmit} noValidate>
          {generalError && (
            <span role="alert" className={styles.errorMessage}>
              {generalError}
            </span>
          )}

          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Credenciales de Operador</legend>

            <section className={styles.fieldGroup}>
              <label htmlFor="identificador" className={styles.label}>
                Usuario o Correo electrónico
              </label>
              <input
                id="identificador"
                name="identificador"
                type="text"
                autoComplete="username"
                value={formData.identificador}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldStatusClass('identificador')}
                placeholder="ej. benja_m o benja@uc.cl"
                aria-invalid={
                  Boolean(generalError) ||
                  (touched.identificador && Boolean(fieldErrors.identificador))
                }
                aria-describedby={
                  touched.identificador && fieldErrors.identificador
                    ? 'error-identificador'
                    : undefined
                }
              />
              {touched.identificador && fieldErrors.identificador && (
                <span id="error-identificador" role="alert" className={styles.errorMessage}>
                  {fieldErrors.identificador}
                </span>
              )}
            </section>

            <section className={styles.fieldGroup}>
              <label htmlFor="password" className={styles.label}>
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getFieldStatusClass('password')}
                placeholder="Ingresa tu contraseña"
                aria-invalid={
                  Boolean(generalError) || (touched.password && Boolean(fieldErrors.password))
                }
                aria-describedby={
                  touched.password && fieldErrors.password ? 'error-password' : undefined
                }
              />
              {touched.password && fieldErrors.password && (
                <span id="error-password" role="alert" className={styles.errorMessage}>
                  {fieldErrors.password}
                </span>
              )}
            </section>
          </fieldset>

          <button type="submit" className={styles.vibrantButton}>
            Ingresar al Sistema
          </button>

          <footer className={styles.formFooter}>
            <p className={styles.switchText}>
              ¿Aún no tienes cuenta?{' '}
              <button
                type="button"
                className={styles.linkButton}
                onClick={() => navigate('/signup')}
              >
                Registrarse
              </button>
            </p>
          </footer>
        </form>
      </section>
    </main>
  )
}

export default Login