import React from 'react';
import { estilos } from '../estilos';

export default function Actividad({ pagina, esAdministrador, registros }) {
  return (
    <>
{esAdministrador && pagina === 'actividad' && (
          <section style={estilos.panel}>
            <h2>Registro de actividad</h2>

            <div style={estilos.tablaContenedor}>
              <table style={estilos.tabla}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Usuario</th>
                    <th>Evento</th>
                    <th>IP</th>
                    <th>Navegador</th>
                    <th>Fecha</th>
                  </tr>
                </thead>

                <tbody>
                  {registros.map(registro => (
                    <tr key={registro.id}>
                      <td>{registro.id}</td>
                      <td>
                        {registro.nombre
                          ? `${registro.nombre} ${registro.apellido || ''}`
                          : registro.id_usuario}
                      </td>
                      <td>{registro.evento}</td>
                      <td>{registro.ip || '-'}</td>
                      <td>{registro.navegador || '-'}</td>
                      <td>
  {registro.fecha_hora
    ? new Date(
        registro.fecha_hora.replace(' ', 'T')
      ).toLocaleString()
    : '-'}
</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {registros.length === 0 && (
                <p>No hay registros de actividad.</p>
              )}
            </div>
          </section>
        )}
    </>
  );
}
