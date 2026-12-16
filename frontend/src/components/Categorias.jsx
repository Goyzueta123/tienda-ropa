import React from 'react';
import { estilos } from '../estilos';

export default function Categorias({ pagina, esAdministrador, guardarCategoria, categoriaFormulario, setCategoriaFormulario, categoriaEditando, cancelarCategoria, categorias, editarCategoria, eliminarCategoria }) {
  return (
    <>
{pagina === 'categorias' && (
          <>
            <section style={estilos.panel}>
              <h2>Gestión de categorías</h2>

              {esAdministrador && (
                <form onSubmit={guardarCategoria} style={estilos.formulario}>
                  <input
                    style={estilos.input}
                    placeholder="Nombre de categoría"
                    value={categoriaFormulario.nombre}
                    onChange={e =>
                      setCategoriaFormulario({
                        ...categoriaFormulario,
                        nombre: e.target.value
                      })
                    }
                    required
                  />

                  <input
                    style={estilos.input}
                    placeholder="Descripción"
                    value={categoriaFormulario.descripcion}
                    onChange={e =>
                      setCategoriaFormulario({
                        ...categoriaFormulario,
                        descripcion: e.target.value
                      })
                    }
                  />

                  <div style={estilos.botonesFormulario}>
                    <button style={estilos.boton} type="submit">
                      {categoriaEditando ? 'Actualizar categoría' : 'Guardar categoría'}
                    </button>

                    {categoriaEditando && (
                      <button
                        style={estilos.botonSecundario}
                        type="button"
                        onClick={cancelarCategoria}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>
              )}
            </section>

            <section style={estilos.panel}>
              <h2>Lista de categorías</h2>

              <div style={estilos.tablaContenedor}>
                <table style={estilos.tabla}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Descripción</th>
                      {esAdministrador && <th>Acciones</th>}
                    </tr>
                  </thead>

                  <tbody>
                    {categorias.map(categoria => (
                      <tr key={categoria.id}>
                        <td>{categoria.id}</td>
                        <td>{categoria.nombre}</td>
                        <td>{categoria.descripcion}</td>

                        {esAdministrador && (
                          <td>
                            <button
                              style={estilos.botonPequeno}
                              onClick={() => editarCategoria(categoria)}
                            >
                              Editar
                            </button>

                            <button
                              style={estilos.botonEliminar}
                              onClick={() => eliminarCategoria(categoria.id)}
                            >
                              Desactivar
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>

                {categorias.length === 0 && (
                  <p>No hay categorías registradas.</p>
                )}
              </div>
            </section>
          </>
        )}
    </>
  );
}
