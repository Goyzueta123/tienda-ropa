import React from 'react';
import { estilos } from '../estilos';

export default function Ventas({ pagina, registrarVenta, productos, ventaProducto, setVentaProducto, ventaCantidad, setVentaCantidad, productoSeleccionado, ventas }) {
  return (
    <>
{pagina === 'ventas' && (
          <>
            <section style={estilos.panel}>
              <h2>Registrar venta</h2>

              <form onSubmit={registrarVenta} style={estilos.formulario}>
                <select
                  style={estilos.input}
                  value={ventaProducto}
                  onChange={e => setVentaProducto(e.target.value)}
                  required
                >
                  <option value="">Seleccionar producto</option>

                  {productos.map(producto => (
                    <option
                      key={producto.id}
                      value={producto.id}
                      disabled={Number(producto.stock) <= 0}
                    >
                      {producto.nombre} — Stock: {producto.stock}
                    </option>
                  ))}
                </select>

                <input
                  style={estilos.input}
                  type="number"
                  min="1"
                  step="1"
                  value={ventaCantidad}
                  onChange={e => setVentaCantidad(e.target.value)}
                  required
                />

                {productoSeleccionado && (
                  <p>
                    Precio unitario: Bs {Number(productoSeleccionado.precio).toFixed(2)}
                    <br />
                    Total: Bs {
                      (Number(productoSeleccionado.precio) * Number(ventaCantidad || 0)).toFixed(2)
                    }
                  </p>
                )}

                <button style={estilos.boton} type="submit">
                  Registrar venta
                </button>
              </form>
            </section>

            <section style={estilos.panel}>
              <h2>Historial de ventas</h2>

              <div style={estilos.tablaContenedor}>
                <table style={estilos.tabla}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Fecha</th>
                      <th>Total</th>
                    </tr>
                  </thead>

                  <tbody>
                    {ventas.map(venta => (
                      <tr key={venta.id}>
                        <td>{venta.id}</td>
                        <td>
                          {venta.fecha
                            ? new Date(venta.fecha).toLocaleString()
                            : '-'}
                        </td>
                        <td>Bs {Number(venta.total).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {ventas.length === 0 && <p>No hay ventas registradas.</p>}
              </div>
            </section>
          </>
        )}
    </>
  );
}
