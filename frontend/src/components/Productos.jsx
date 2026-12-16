import React from 'react';
import { estilos } from '../estilos';

export default function Productos({ pagina, esAdministrador, guardar, formulario, cambiar, editando, cancelar, categorias, productos, editar, eliminar }) {
  return (
    <>
{pagina === 'productos' && (
          <>
            <section style={estilos.panel}>
              <h2>Gestión de productos</h2>

              {esAdministrador && (
                <form onSubmit={guardar} style={estilos.formulario}>

                  <input
                    style={estilos.input}
                    name="nombre"
                    placeholder="Nombre del producto"
                    value={formulario.nombre}
                    onChange={cambiar}
                    required
                  />

                  <input
                    style={estilos.input}
                    name="descripcion"
                    placeholder="Descripción"
                    value={formulario.descripcion}
                    onChange={cambiar}
                  />

                  <input
                    style={estilos.input}
                    name="precio"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Precio (Bs)"
                    value={formulario.precio}
                    onChange={cambiar}
                    required
                  />

                  <input
                    style={estilos.input}
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Cantidad en stock"
                    value={formulario.stock}
                    onChange={cambiar}
                    required
                  />

                  <input
                    style={estilos.input}
                    name="talla"
                    placeholder="Talla"
                    value={formulario.talla}
                    onChange={cambiar}
                  />

                  <input
                    style={estilos.input}
                    name="color"
                    placeholder="Color"
                    value={formulario.color}
                    onChange={cambiar}
                  />

                  <select
                    style={estilos.input}
                    name="id_categoria"
                    value={formulario.id_categoria}
                    onChange={cambiar}
                    required
                  >
                    <option value="">Seleccionar categoría</option>

                    {categorias.map(categoria => (
                      <option key={categoria.id} value={categoria.id}>
                        {categoria.nombre}
                      </option>
                    ))}
                  </select>

                  <div style={estilos.botonesFormulario}>
                    <button style={estilos.boton} type="submit">
                      {editando ? 'Actualizar producto' : 'Guardar producto'}
                    </button>

                    {editando && (
                      <button
                        style={estilos.botonSecundario}
                        type="button"
                        onClick={cancelar}
                      >
                        Cancelar
                      </button>
                    )}
                  </div>

                </form>
              )}
            </section>

            <section style={estilos.panel}>
              <h2>Lista de productos</h2>

              <div style={estilos.tablaContenedor}>
                <table style={estilos.tabla}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Producto</th>
                      <th>Precio</th>
                      <th>Stock</th>
                      <th>Talla</th>
                      <th>Color</th>
                      <th>Categoría</th>
                      {esAdministrador && <th>Acciones</th>}
                    </tr>
                  </thead>

                  <tbody>
                    {productos.map(producto => (
                      <tr key={producto.id}>
                        <td>{producto.id}</td>
                        <td>{producto.nombre}</td>
                        <td>Bs {Number(producto.precio).toFixed(2)}</td>
                        <td>{producto.stock}</td>
                        <td>{producto.talla || '-'}</td>
                        <td>{producto.color || '-'}</td>
                        <td>
                          {categorias.find(
                            categoria =>
                              Number(categoria.id) === Number(producto.id_categoria)
                          )?.nombre || '-'}
                        </td>

                        {esAdministrador && (
                          <td>
                            <button
                              style={estilos.botonPequeno}
                              onClick={() => editar(producto)}
                            >
                              Editar
                            </button>

                            <button
                              style={estilos.botonEliminar}
                              onClick={() => eliminar(producto.id)}
                            >
                              Desactivar
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>

                {productos.length === 0 && (
                  <p>No hay productos registrados.</p>
                )}
              </div>
            </section>
          </>
        )}
    </>
  );
}
