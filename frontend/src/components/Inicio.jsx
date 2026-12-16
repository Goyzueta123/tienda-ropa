import React from 'react';
import { estilos } from '../estilos';

export default function Inicio({ pagina, productos, unidades, valor, categorias, productosBajoStock, totalVentas, productosPorCategoria, maxProductos }) {
  return (
    <>
{pagina === 'inicio' && (
          <>
            <section style={estilos.bienvenida}>
              <h2>Bienvenido a Tienda de Ropa</h2>
              <p>
                Aquí puedes consultar el estado general de tu inventario y ventas.
              </p>
            </section>

            <section style={estilos.tarjetas}>
              <div style={estilos.tarjeta}>
                <span>Productos registrados</span>
                <strong>{productos.length}</strong>
              </div>

              <div style={estilos.tarjeta}>
                <span>Unidades en inventario</span>
                <strong>{unidades}</strong>
              </div>

              <div style={estilos.tarjeta}>
                <span>Valor del inventario</span>
                <strong>Bs {valor.toFixed(2)}</strong>
              </div>

              <div style={estilos.tarjeta}>
                <span>Categorías</span>
                <strong>{categorias.length}</strong>
              </div>

              <div style={estilos.tarjeta}>
                <span>Productos con poco stock</span>
                <strong>{productosBajoStock.length}</strong>
              </div>

              <div style={estilos.tarjeta}>
                <span>Total de ventas</span>
                <strong>Bs {totalVentas.toFixed(2)}</strong>
              </div>
            </section>

            <section style={estilos.panel}>
              <h2>Productos por categoría</h2>

              {productosPorCategoria.length === 0 ? (
                <p>No hay categorías registradas.</p>
              ) : (
                productosPorCategoria.map((categoria, indice) => (
                  <div key={indice} style={estilos.barraContenedor}>
                    <div style={estilos.barraTexto}>
                      <span>{categoria.nombre}</span>
                      <strong>{categoria.cantidad}</strong>
                    </div>

                    <div style={estilos.fondoBarra}>
                      <div
                        style={{
                          ...estilos.barra,
                          width: `${(categoria.cantidad / maxProductos) * 100}%`
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </section>

            <section style={estilos.panel}>
              <h2>Productos con poco stock</h2>

              {productosBajoStock.length === 0 ? (
                <p>No hay productos con poco stock.</p>
              ) : (
                <div style={estilos.tablaContenedor}>
                  <table style={estilos.tabla}>
                    <thead>
                      <tr>
                        <th>Producto</th>
                        <th>Stock disponible</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productosBajoStock.map(producto => (
                        <tr key={producto.id}>
                          <td>{producto.nombre}</td>
                          <td>{producto.stock}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
    </>
  );
}
