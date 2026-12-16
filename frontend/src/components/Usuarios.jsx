import React from 'react';
import { estilos } from '../estilos';

export default function Usuarios({ pagina, esAdministrador, guardarUsuario, usuarioFormulario, cambiarUsuario, usuarioEditando, seguridadUsuario, cancelarUsuario, usuarios, editarUsuario, desactivarUsuario, reactivarUsuario }) {
  return (
    <>
{esAdministrador && pagina === 'usuarios' && (
          <>
            <section style={estilos.panel}>
              <h2>Gestión de usuarios</h2>

              <form onSubmit={guardarUsuario} style={estilos.formulario}>
                <input
                  style={estilos.input}
                  name="nombre"
                  placeholder="Nombre"
                  value={usuarioFormulario.nombre}
                  onChange={cambiarUsuario}
                  required
                />

                <input
                  style={estilos.input}
                  name="apellido"
                  placeholder="Apellido"
                  value={usuarioFormulario.apellido}
                  onChange={cambiarUsuario}
                  required
                />

                <input
                  style={estilos.input}
                  name="correo"
                  type="email"
                  placeholder="Correo electrónico"
                  value={usuarioFormulario.correo}
                  onChange={cambiarUsuario}
                  required
                />

                <input
                  style={estilos.input}
                  name="password"
                  type="password"
                  placeholder={
                    usuarioEditando
                      ? 'Nueva contraseña (opcional)'
                      : 'Contraseña (mínimo 8 caracteres)'
                  }
                  value={usuarioFormulario.password}
                  onChange={cambiarUsuario}
                  required={!usuarioEditando}
                  minLength={8}
                />

                {usuarioFormulario.password && (
                  <div style={estilos.seguridadPassword}>
                    <div style={estilos.seguridadEncabezado}>
                      <span>Seguridad de la contraseña</span>
                      <strong style={{ color: seguridadUsuario.color }}>
                        {seguridadUsuario.nivel}
                      </strong>
                    </div>
                    <div style={estilos.fondoBarra}>
                      <div
                        style={{
                          ...estilos.barra,
                          width: `${seguridadUsuario.porcentaje}%`,
                          background: seguridadUsuario.color
                        }}
                      />
                    </div>
                  </div>
                )}

                <select
                  style={estilos.input}
                  name="id_rol"
                  value={usuarioFormulario.id_rol}
                  onChange={cambiarUsuario}
                  required
                >
                  <option value="1">Administrador</option>
                  <option value="2">Vendedor</option>
                </select>

                <div style={estilos.botonesFormulario}>
                  <button style={estilos.boton} type="submit">
                    {usuarioEditando ? 'Actualizar usuario' : 'Guardar usuario'}
                  </button>

                  {usuarioEditando && (
                    <button
                      style={estilos.botonSecundario}
                      type="button"
                      onClick={cancelarUsuario}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section style={estilos.panel}>
              <h2>Usuarios registrados</h2>

              <div style={estilos.tablaContenedor}>
                <table style={estilos.tabla}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Rol</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>

                  <tbody>
                    {usuarios.map(usuario => (
                      <tr key={usuario.id}>
                        <td>{usuario.id}</td>
                        <td>{usuario.nombre} {usuario.apellido}</td>
                        <td>{usuario.correo}</td>
                        <td>
                          {Number(usuario.id_rol) === 1
                            ? 'Administrador'
                            : 'Vendedor'}
                        </td>
                        <td>
                          {Number(usuario.estado) === 1
                            ? 'Activo'
                            : 'Inactivo'}
                        </td>
                        <td>
                          <button
                            style={estilos.botonPequeno}
                            onClick={() => editarUsuario(usuario)}
                          >
                            Editar
                          </button>

                          {Number(usuario.estado) === 1 ? (
                            <button
                              style={estilos.botonEliminar}
                              onClick={() => desactivarUsuario(usuario.id)}
                            >
                              Desactivar
                            </button>
                          ) : (
                            <button
                              style={estilos.botonPequeno}
                              onClick={() => reactivarUsuario(usuario.id)}
                            >
                              Reactivar
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
    </>
  );
}
