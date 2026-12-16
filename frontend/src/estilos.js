export const estilos = {
  aplicacion: {
    display: 'flex',
    minHeight: '100vh',
    background: '#f3f5f9',
    color: '#263248',
    fontFamily: 'Arial, sans-serif'
  },

  sidebar: {
    width: '245px',
    minWidth: '245px',
    background: '#17243b',
    color: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    padding: '22px 15px',
    boxSizing: 'border-box'
  },

  marca: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '5px 8px 25px',
    borderBottom: '1px solid #34415a'
  },

  logo: {
    width: '45px',
    height: '45px',
    borderRadius: '12px',
    background: '#d5a64b',
    color: '#17243b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '19px'
  },

  textoMarca: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px'
  },

  menu: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '25px'
  },

  opcion: {
    display: 'flex',
    alignItems: 'center',
    gap: '13px',
    padding: '13px 14px',
    border: 'none',
    borderRadius: '9px',
    background: 'transparent',
    color: '#d8deea',
    textAlign: 'left',
    fontSize: '14px',
    cursor: 'pointer'
  },

  opcionActiva: {
    background: '#d5a64b',
    color: '#17243b',
    fontWeight: 'bold'
  },

  footer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '7px',
    marginTop: 'auto',
    padding: '20px 8px 0',
    borderTop: '1px solid #34415a',
    fontSize: '13px'
  },

  botonCerrar: {
    marginTop: '10px',
    padding: '10px',
    background: '#34415a',
    border: 'none',
    borderRadius: '7px',
    color: '#ffffff',
    cursor: 'pointer'
  },

  contenido: {
    flex: 1,
    minWidth: 0,
    padding: '28px',
    boxSizing: 'border-box'
  },

  encabezado: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '15px',
    marginBottom: '25px',
    flexWrap: 'wrap'
  },

  migas: {
    color: '#8a94a6',
    fontSize: '11px',
    letterSpacing: '1px'
  },

  titulo: {
    margin: '7px 0 0',
    color: '#17243b',
    fontSize: '27px'
  },

  usuario: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    textAlign: 'right',
    fontSize: '13px'
  },

  bienvenida: {
    background: '#17243b',
    color: '#ffffff',
    padding: '28px',
    borderRadius: '13px',
    marginBottom: '22px'
  },

  tarjetas: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
    gap: '15px',
    marginBottom: '22px'
  },

  tarjeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    background: '#ffffff',
    border: '1px solid #e4e8ef',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 3px 12px rgba(20,35,60,0.04)'
  },

  panel: {
    background: '#ffffff',
    border: '1px solid #e4e8ef',
    borderRadius: '12px',
    padding: '22px',
    marginBottom: '22px',
    boxShadow: '0 3px 12px rgba(20,35,60,0.04)'
  },

  formulario: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '13px',
    marginTop: '18px'
  },

  input: {
    width: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
    padding: '12px',
    border: '1px solid #dce1e9',
    borderRadius: '7px',
    fontSize: '14px',
    background: '#ffffff'
  },

  botonesFormulario: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'wrap'
  },

  boton: {
    padding: '12px 18px',
    border: 'none',
    borderRadius: '7px',
    background: '#d5a64b',
    color: '#17243b',
    fontWeight: 'bold',
    cursor: 'pointer'
  },

  botonSecundario: {
    padding: '12px 18px',
    border: '1px solid #cbd2dd',
    borderRadius: '7px',
    background: '#ffffff',
    color: '#263248',
    cursor: 'pointer'
  },

  botonPequeno: {
    padding: '7px 10px',
    margin: '3px',
    border: 'none',
    borderRadius: '5px',
    background: '#d5a64b',
    color: '#17243b',
    cursor: 'pointer'
  },

  botonEliminar: {
    padding: '7px 10px',
    margin: '3px',
    border: 'none',
    borderRadius: '5px',
    background: '#e7e1d7',
    color: '#51483d',
    cursor: 'pointer'
  },

  tablaContenedor: {
    width: '100%',
    overflowX: 'auto'
  },

  tabla: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '15px',
    fontSize: '13px'
  },

  barraContenedor: {
    margin: '18px 0'
  },

  barraTexto: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '7px',
    fontSize: '14px'
  },

  fondoBarra: {
    width: '100%',
    height: '10px',
    background: '#edf0f5',
    borderRadius: '10px',
    overflow: 'hidden'
  },

  barra: {
    height: '100%',
    background: '#d5a64b',
    borderRadius: '10px'
  },

  totalVenta: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#17243b'
  },

  mensaje: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px',
    padding: '13px 16px',
    marginBottom: '18px',
    background: '#fff3d9',
    color: '#765315',
    border: '1px solid #f0d99f',
    borderRadius: '8px'
  },

  cerrarMensaje: {
    border: 'none',
    background: 'transparent',
    fontSize: '20px',
    cursor: 'pointer',
    color: '#765315'
  },

  textoCargando: {
    color: '#667085',
    fontSize: '14px'
  },

  seguridadPassword: {
    gridColumn: '1 / -1',
    color: '#667085',
    fontSize: '12px'
  },

  seguridadEncabezado: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '8px'
  },

  cargandoSesion: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
    background: '#101827',
    color: '#ffffff',
    fontFamily: 'Arial, sans-serif'
  }
};