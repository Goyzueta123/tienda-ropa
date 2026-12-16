import React from 'react';
import { estilos } from '../estilos';

export default function Reportes({ pagina, ventas, totalVentas, productos, generarReporte }) {
  return (
    <>
{pagina === 'reportes' && (
          <section style={estilos.panel}>
            <h2>Reportes del sistema</h2>

            <div style={estilos.tarjetas}>
              <div style={estilos.tarjeta}>
                <span>Total de ventas</span>
                <strong>{ventas.length}</strong>
              </div>

              <div style={estilos.tarjeta}>
                <span>Importe vendido</span>
                <strong>Bs {totalVentas.toFixed(2)}</strong>
              </div>

              <div style={estilos.tarjeta}>
                <span>Productos registrados</span>
                <strong>{productos.length}</strong>
              </div>
            </div>

            <button style={estilos.boton} onClick={generarReporte}>
              Generar reporte PDF
            </button>
          </section>
        )}
    </>
  );
}
