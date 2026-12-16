
import React, { useEffect, useState } from 'react';
import evaluarPassword from '../passwordStrength';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function Login({ onLogin }) {
  const [vista, setVista] = useState('login');

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);

  const [codigo, setCodigo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [mostrarNuevaPassword, setMostrarNuevaPassword] = useState(false);

  const [mensaje, setMensaje] = useState('');
  const [tipoMensaje, setTipoMensaje] = useState('error');
  const [cargando, setCargando] = useState(false);

  const [captcha, setCaptcha] = useState(null);
  const [captchaToken, setCaptchaToken] = useState('');
  const [respuestaCaptcha, setRespuestaCaptcha] = useState('');

  const seguridad = evaluarPassword(nuevaPassword);

  useEffect(() => {
    renovarCaptcha();
  }, []);

  function mostrarMensaje(texto, tipo = 'error') {
    setMensaje(texto);
    setTipoMensaje(tipo);
  }

  async function renovarCaptcha() {
    setCaptcha(null);
    setCaptchaToken('');
    setRespuestaCaptcha('');
    try {
      const respuesta = await fetch(`${API}/auth/captcha`);
      const datos = await respuesta.json();
      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo cargar el CAPTCHA.');
      }
      setCaptcha(datos);
      setCaptchaToken(datos.captchaToken);
    } catch (error) {
      console.error('Error al cargar CAPTCHA:', error);
      mostrarMensaje(error.message || 'No se pudo cargar el CAPTCHA.');
    }
  }

  function volverLogin() {
    setVista('login');
    setMensaje('');
    setCodigo('');
    setNuevaPassword('');
    renovarCaptcha();
  }

  async function iniciarSesion(e) {
    e.preventDefault();
    setMensaje('');

    if (!correo.trim() || !password) {
      mostrarMensaje('Ingresa tu correo y contraseña.');
      return;
    }

    if (respuestaCaptcha.trim() === '') {
      mostrarMensaje('Resuelve el CAPTCHA para continuar.');
      return;
    }

    if (!captchaToken) {
      mostrarMensaje('Espera a que cargue el CAPTCHA.');
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          correo: correo.trim(),
          password,
          captchaToken,
          captchaRespuesta: respuestaCaptcha.trim()
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || 'No se pudo iniciar sesión.');
        renovarCaptcha();
        return;
      }

      if (!datos.token) {
        mostrarMensaje('El servidor no entregó el token de seguridad.');
        renovarCaptcha();
        return;
      }

      sessionStorage.setItem('token', datos.token);
      setMensaje('');
      onLogin(datos.usuario);

    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      mostrarMensaje('No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  }

  // SOLICITAR CÓDIGO POR CORREO
  async function solicitarCodigo(e) {
    e.preventDefault();
    setMensaje('');

    if (!correo.trim()) {
      mostrarMensaje('Ingresa tu correo electrónico.');
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(`${API}/auth/recuperar-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          correo: correo.trim()
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || 'No se pudo solicitar el código.');
        return;
      }

      mostrarMensaje(datos.mensaje, 'exito');
      setVista('restablecer');

    } catch (error) {
      console.error(error);
      mostrarMensaje('No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  }

  // CAMBIAR CONTRASEÑA
  async function restablecerPassword(e) {
    e.preventDefault();
    setMensaje('');

    if (!correo.trim() || !codigo.trim() || !nuevaPassword) {
      mostrarMensaje('Completa todos los campos.');
      return;
    }

    if (!/^\d{6}$/.test(codigo.trim())) {
      mostrarMensaje('El código debe tener seis dígitos.');
      return;
    }

    if (nuevaPassword.length < 8) {
      mostrarMensaje('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (seguridad.nivel === 'Débil') {
      mostrarMensaje('Tu contraseña es débil. Mejora su seguridad antes de continuar.');
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(`${API}/auth/restablecer-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          correo: correo.trim(),
          codigo: codigo.trim(),
          nuevaPassword
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        mostrarMensaje(datos.mensaje || 'No se pudo cambiar la contraseña.');
        return;
      }

      mostrarMensaje(datos.mensaje, 'exito');
      setCodigo('');
      setNuevaPassword('');

      setTimeout(() => {
        setVista('login');
        setPassword('');
        setMensaje('');
      }, 2000);

    } catch (error) {
      console.error(error);
      mostrarMensaje('No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div style={estilos.contenedor}>
      <div style={estilos.tarjeta}>
        <div style={estilos.logo}>TR</div>

        <h1 style={estilos.titulo}>TIENDA DE ROPA</h1>
        <p style={estilos.subtitulo}>Sistema de gestión</p>

        {vista === 'login' && (
          <>
            <h2 style={estilos.tituloFormulario}>Iniciar sesión</h2>

            <form onSubmit={iniciarSesion}>
              <label style={estilos.label}>Correo electrónico</label>

              <input
                type="email"
                placeholder="Ingresa tu correo"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                style={estilos.input}
                autoComplete="username"
              />

              <label style={estilos.label}>Contraseña</label>

              <div style={estilos.contenedorPassword}>
                <input
                  type={mostrarPassword ? 'text' : 'password'}
                  placeholder="Ingresa tu contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={estilos.inputPassword}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  onClick={() => setMostrarPassword(!mostrarPassword)}
                  style={estilos.botonMostrar}
                >
                  {mostrarPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>

              <div style={estilos.enlaceContenedor}>
                <button
                  type="button"
                  style={estilos.enlace}
                  onClick={() => {
                    setVista('recuperar');
                    setMensaje('');
                  }}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              <label style={estilos.label}>Verificación CAPTCHA</label>

              <div style={estilos.captcha}>
                <span>
                  {captcha
                    ? `¿Cuánto es ${captcha.numero1} + ${captcha.numero2}?`
                    : 'Cargando CAPTCHA...'}
                </span>

                <button
                  type="button"
                  onClick={renovarCaptcha}
                  style={estilos.botonRenovar}
                >
                  ↻
                </button>
              </div>

              <input
                type="number"
                placeholder="Escribe el resultado"
                value={respuestaCaptcha}
                onChange={(e) => setRespuestaCaptcha(e.target.value)}
                style={estilos.input}
              />

              {mensaje && (
                <div style={estilos.mensaje}>
                  {mensaje}
                </div>
              )}

              <button
                type="submit"
                disabled={cargando || !captchaToken}
                style={estilos.boton}
              >
                {cargando ? 'Ingresando...' : 'Ingresar'}
              </button>
            </form>
          </>
        )}

        {vista === 'recuperar' && (
          <>
            <h2 style={estilos.tituloFormulario}>
              Recuperar contraseña
            </h2>

            <p style={estilos.texto}>
              Ingresa el correo asociado a tu cuenta. Te enviaremos un código
              de recuperación.
            </p>

            <form onSubmit={solicitarCodigo}>
              <label style={estilos.label}>Correo electrónico</label>

              <input
                type="email"
                placeholder="Ingresa tu correo"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                style={estilos.input}
              />

              {mensaje && (
                <div style={mensajeEstilo(tipoMensaje)}>
                  {mensaje}
                </div>
              )}

              <button
                type="submit"
                disabled={cargando}
                style={estilos.boton}
              >
                {cargando ? 'Enviando...' : 'Enviar código'}
              </button>

              <button
                type="button"
                onClick={volverLogin}
                style={estilos.botonSecundario}
              >
                Volver al inicio de sesión
              </button>
            </form>
          </>
        )}

        {vista === 'restablecer' && (
          <>
            <h2 style={estilos.tituloFormulario}>
              Nueva contraseña
            </h2>

            <p style={estilos.texto}>
              Revisa tu correo e introduce el código de seis dígitos.
            </p>

            <form onSubmit={restablecerPassword}>
              <label style={estilos.label}>Código de recuperación</label>

              <input
                type="text"
                inputMode="numeric"
                maxLength="6"
                placeholder="Ejemplo: 123456"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
                style={estilos.input}
              />

              <label style={estilos.label}>Nueva contraseña</label>

              <div style={estilos.contenedorPassword}>
                <input
                  type={mostrarNuevaPassword ? 'text' : 'password'}
                  placeholder="Mínimo 8 caracteres"
                  value={nuevaPassword}
                  onChange={(e) => setNuevaPassword(e.target.value)}
                  style={estilos.inputPassword}
                />

                <button
                  type="button"
                  onClick={() => setMostrarNuevaPassword(!mostrarNuevaPassword)}
                  style={estilos.botonMostrar}
                >
                  {mostrarNuevaPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>

              {nuevaPassword && (
                <div style={estilos.seguridad}>
                  <div style={estilos.seguridadEncabezado}>
                    <span>Seguridad de la contraseña</span>
                    <strong style={{ color: seguridad.color }}>
                      {seguridad.nivel}
                    </strong>
                  </div>

                  <div style={estilos.fondoBarra}>
                    <div
                      style={{
                        ...estilos.barra,
                        width: `${seguridad.porcentaje}%`,
                        background: seguridad.color
                      }}
                    />
                  </div>

                  {seguridad.recomendaciones.length > 0 && (
                    <div style={estilos.recomendaciones}>
                      {seguridad.recomendaciones.map((item, index) => (
                        <p key={index}>• {item}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {mensaje && (
                <div style={mensajeEstilo(tipoMensaje)}>
                  {mensaje}
                </div>
              )}

              <button
                type="submit"
                disabled={cargando}
                style={estilos.boton}
              >
                {cargando ? 'Guardando...' : 'Cambiar contraseña'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setVista('recuperar');
                  setMensaje('');
                }}
                style={estilos.botonSecundario}
              >
                Solicitar otro código
              </button>
            </form>
          </>
        )}

        <p style={estilos.pie}>
          Tienda de Ropa · Sistema de gestión
        </p>
      </div>
    </div>
  );
}

function mensajeEstilo(tipo) {
  return {
    ...(tipo === 'exito' ? estilos.mensajeExito : estilos.mensaje)
  };
}

const estilos = {
  contenedor: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#101827',
    padding: '20px',
    boxSizing: 'border-box'
  },
  tarjeta: {
    width: '100%',
    maxWidth: '420px',
    background: '#182438',
    padding: '35px',
    borderRadius: '14px',
    boxSizing: 'border-box',
    boxShadow: '0 10px 35px rgba(0,0,0,0.3)'
  },
  logo: {
    width: '65px',
    height: '65px',
    borderRadius: '14px',
    background: '#d4a94d',
    color: '#101827',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
    fontWeight: 'bold',
    margin: '0 auto 18px'
  },
  titulo: {
    textAlign: 'center',
    color: '#ffffff',
    fontSize: '23px',
    margin: '0'
  },
  subtitulo: {
    textAlign: 'center',
    color: '#aab5c5',
    marginBottom: '30px'
  },
  tituloFormulario: {
    color: '#d4a94d',
    fontSize: '21px',
    marginBottom: '25px'
  },
  texto: {
    color: '#aab5c5',
    fontSize: '14px',
    lineHeight: '1.6',
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    color: '#ffffff',
    marginBottom: '8px',
    fontSize: '14px'
  },
  input: {
    width: '100%',
    padding: '13px',
    marginBottom: '20px',
    border: '1px solid #34445c',
    borderRadius: '7px',
    background: '#101827',
    color: '#ffffff',
    boxSizing: 'border-box',
    outline: 'none'
  },
  contenedorPassword: {
    display: 'flex',
    gap: '8px',
    marginBottom: '20px'
  },
  inputPassword: {
    flex: 1,
    minWidth: 0,
    padding: '13px',
    border: '1px solid #34445c',
    borderRadius: '7px',
    background: '#101827',
    color: '#ffffff',
    boxSizing: 'border-box'
  },
  botonMostrar: {
    background: '#34445c',
    color: '#ffffff',
    border: 'none',
    borderRadius: '7px',
    padding: '0 12px',
    cursor: 'pointer'
  },
  seguridad: {
    marginTop: '-8px',
    marginBottom: '20px',
    color: '#ffffff',
    fontSize: '12px'
  },
  seguridadEncabezado: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '8px'
  },
  fondoBarra: {
    width: '100%',
    height: '7px',
    background: '#34445c',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  barra: {
    height: '100%',
    borderRadius: '10px',
    transition: 'width 0.3s ease, background 0.3s ease'
  },
  recomendaciones: {
    color: '#aab5c5',
    marginTop: '8px',
    lineHeight: '1.5'
  },
  enlaceContenedor: {
    textAlign: 'right',
    marginTop: '-10px',
    marginBottom: '20px'
  },
  enlace: {
    background: 'none',
    border: 'none',
    color: '#d4a94d',
    cursor: 'pointer',
    fontSize: '13px'
  },
  captcha: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: '#101827',
    color: '#d4a94d',
    padding: '12px',
    border: '1px solid #34445c',
    borderRadius: '7px',
    marginBottom: '12px',
    fontWeight: 'bold'
  },
  botonRenovar: {
    background: '#34445c',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    padding: '7px 12px',
    cursor: 'pointer',
    fontSize: '18px'
  },
  mensaje: {
    background: '#34445c',
    color: '#ffffff',
    padding: '12px',
    borderRadius: '7px',
    marginBottom: '18px',
    fontSize: '14px'
  },
  mensajeExito: {
    background: '#d4a94d',
    color: '#101827',
    padding: '12px',
    borderRadius: '7px',
    marginBottom: '18px',
    fontSize: '14px'
  },
  boton: {
    width: '100%',
    padding: '14px',
    background: '#d4a94d',
    color: '#101827',
    border: 'none',
    borderRadius: '7px',
    fontWeight: 'bold',
    fontSize: '15px',
    cursor: 'pointer'
  },
  botonSecundario: {
    width: '100%',
    padding: '12px',
    marginTop: '12px',
    background: '#34445c',
    color: '#ffffff',
    border: 'none',
    borderRadius: '7px',
    cursor: 'pointer'
  },
  pie: {
    textAlign: 'center',
    color: '#8794a8',
    fontSize: '12px',
    marginTop: '28px'
  }
};

export default Login;
