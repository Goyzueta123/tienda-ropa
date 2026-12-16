import React, { useEffect, useState } from 'react';
import Login from './components/Login';
import Inicio from './components/Inicio';
import Productos from './components/Productos';
import Categorias from './components/Categorias';
import Ventas from './components/Ventas';
import Reportes from './components/Reportes';
import Usuarios from './components/Usuarios';
import Actividad from './components/Actividad';
import { estilos } from './estilos';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import evaluarPassword from './passwordStrength';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// REALIZAR PETICIONES ENVIANDO EL TOKEN JWT
async function fetchConToken(url, opciones = {}) {
  const token = sessionStorage.getItem('token');

  const headers = {
    ...(opciones.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };

  return window.fetch(url, {
    ...opciones,
    headers
  });
}

const vacio = {
  nombre: '',
  descripcion: '',
  precio: '',
  stock: '',
  talla: '',
  color: '',
  id_categoria: ''
};

const usuarioVacio = {
  nombre: '',
  apellido: '',
  correo: '',
  password: '',
  id_rol: '2'
};

const opciones = [
  { id: 'inicio', nombre: 'Inicio', icono: '⌂' },
  { id: 'productos', nombre: 'Productos', icono: '▣' },
  { id: 'categorias', nombre: 'Categorías', icono: '▤' },
  { id: 'ventas', nombre: 'Ventas', icono: '↗' },
  { id: 'reportes', nombre: 'Reportes', icono: '▥' },
  { id: 'usuarios', nombre: 'Usuarios', icono: '♙' },
  { id: 'actividad', nombre: 'Actividad', icono: '◷' }
];

export default function App() {
  const [pagina, setPagina] = useState('inicio');
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [registros, setRegistros] = useState([]);

  const [formulario, setFormulario] = useState(vacio);
  const [editando, setEditando] = useState(null);

  const [categoriaFormulario, setCategoriaFormulario] = useState({
    nombre: '',
    descripcion: ''
  });
  const [categoriaEditando, setCategoriaEditando] = useState(null);

  const [usuarioFormulario, setUsuarioFormulario] = useState(usuarioVacio);
  const [usuarioEditando, setUsuarioEditando] = useState(null);

  const [ventaProducto, setVentaProducto] = useState('');
  const [ventaCantidad, setVentaCantidad] = useState(1);

  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(true);
  const [restaurandoSesion, setRestaurandoSesion] = useState(true);

  // IDENTIFICAR SI ES ADMINISTRADOR
  const esAdministrador = Number(usuarioActual?.id_rol) === 1;
  const seguridadUsuario = evaluarPassword(usuarioFormulario.password);

  const opcionesVisibles = esAdministrador
    ? opciones
    : opciones.filter(opcion =>
        !['usuarios', 'actividad'].includes(opcion.id)
      );

  // CARGAR DATOS
  async function cargarDatos() {
    setCargando(true);

    try {
      const [p, c, v] = await Promise.all([
        fetchConToken(`${API}/productos`),
        fetchConToken(`${API}/categorias`),
        fetchConToken(`${API}/ventas`)
      ]);

      if (!p.ok || !c.ok || !v.ok) {
        throw new Error('No se pudieron cargar los datos');
      }

      setProductos(await p.json());
      setCategorias(await c.json());
      setVentas(await v.json());

      if (esAdministrador) {
        const [u, r] = await Promise.all([
          fetchConToken(`${API}/usuarios`),
          fetchConToken(`${API}/registros`)
        ]);

        if (!u.ok || !r.ok) {
          throw new Error('No se pudieron cargar los datos administrativos');
        }

        setUsuarios(await u.json());
        setRegistros(await r.json());
      } else {
        setUsuarios([]);
        setRegistros([]);
      }

    } catch (error) {
      setMensaje(`${error.message}. Comprueba que Node.js esté funcionando.`);
    } finally {
      setCargando(false);
    }
  }

  // CARGAR DATOS DESPUÉS DE INICIAR SESIÓN
  useEffect(() => {
    if (usuarioActual) {
      cargarDatos();
    }
  }, [usuarioActual]);

  useEffect(() => {
    let activa = true;

    async function restaurar() {
      const token = sessionStorage.getItem('token');
      if (!token) {
        setRestaurandoSesion(false);
        return;
      }

      try {
        const respuesta = await fetchConToken(`${API}/auth/me`);
        if (!respuesta.ok) {
          throw new Error('La sesión venció.');
        }
        const datos = await respuesta.json();
        if (activa) setUsuarioActual(datos.usuario);
      } catch {
        sessionStorage.removeItem('token');
      } finally {
        if (activa) setRestaurandoSesion(false);
      }
    }

    restaurar();
    return () => {
      activa = false;
    };
  }, []);

  // PRODUCTOS
  function cambiar(e) {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value
    });
  }

  async function guardar(e) {
    e.preventDefault();
    setMensaje('');

    const datos = {
      ...formulario,
      precio: Number(formulario.precio),
      stock: Number(formulario.stock),
      id_categoria: Number(formulario.id_categoria)
    };

    try {
      const respuesta = await fetchConToken(
        editando
          ? `${API}/productos/${editando}`
          : `${API}/productos`,
        {
          method: editando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(datos)
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'Error al guardar producto');
      }

      setMensaje(resultado.mensaje);
      setFormulario(vacio);
      setEditando(null);
      await cargarDatos();

    } catch (error) {
      setMensaje(error.message);
    }
  }

  function editar(producto) {
    setEditando(producto.id);

    setFormulario({
      nombre: producto.nombre || '',
      descripcion: producto.descripcion || '',
      precio: producto.precio,
      stock: producto.stock,
      talla: producto.talla || '',
      color: producto.color || '',
      id_categoria: producto.id_categoria
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function eliminar(id) {
    if (!window.confirm('¿Deseas desactivar este producto?')) return;

    try {
      const respuesta = await fetchConToken(`${API}/productos/${id}`, {
        method: 'DELETE'
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'Error al desactivar');
      }

      setMensaje(resultado.mensaje);
      await cargarDatos();

    } catch (error) {
      setMensaje(error.message);
    }
  }

  function cancelar() {
    setFormulario(vacio);
    setEditando(null);
  }

  // CATEGORÍAS
  async function guardarCategoria(e) {
    e.preventDefault();
    setMensaje('');

    const datos = {
      nombre: categoriaFormulario.nombre.trim(),
      descripcion: categoriaFormulario.descripcion.trim()
    };

    try {
      const respuesta = await fetchConToken(
        categoriaEditando
          ? `${API}/categorias/${categoriaEditando}`
          : `${API}/categorias`,
        {
          method: categoriaEditando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(datos)
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'Error al guardar categoría');
      }

      setMensaje(resultado.mensaje);
      setCategoriaFormulario({ nombre: '', descripcion: '' });
      setCategoriaEditando(null);
      await cargarDatos();

    } catch (error) {
      setMensaje(error.message);
    }
  }

  function editarCategoria(categoria) {
    setCategoriaEditando(categoria.id);

    setCategoriaFormulario({
      nombre: categoria.nombre || '',
      descripcion: categoria.descripcion || ''
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function eliminarCategoria(id) {
    if (!window.confirm('¿Deseas desactivar esta categoría?')) return;

    try {
      const respuesta = await fetchConToken(`${API}/categorias/${id}`, {
        method: 'DELETE'
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'Error al desactivar categoría');
      }

      setMensaje(resultado.mensaje);
      setCategoriaFormulario({ nombre: '', descripcion: '' });
      setCategoriaEditando(null);
      await cargarDatos();

    } catch (error) {
      setMensaje(error.message);
    }
  }

  function cancelarCategoria() {
    setCategoriaFormulario({ nombre: '', descripcion: '' });
    setCategoriaEditando(null);
  }

  // USUARIOS
  function cambiarUsuario(e) {
    setUsuarioFormulario({
      ...usuarioFormulario,
      [e.target.name]: e.target.value
    });
  }

  async function guardarUsuario(e) {
    e.preventDefault();
    setMensaje('');

    const datos = {
      ...usuarioFormulario,
      id_rol: Number(usuarioFormulario.id_rol)
    };

    if (!usuarioEditando && datos.password.length < 8) {
      setMensaje('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (datos.password && evaluarPassword(datos.password).nivel === 'Débil') {
      setMensaje('La contraseña es débil. Agrega mayúsculas, números o símbolos.');
      return;
    }

    try {
      const respuesta = await fetchConToken(
        usuarioEditando
          ? `${API}/usuarios/${usuarioEditando}`
          : `${API}/usuarios`,
        {
          method: usuarioEditando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(datos)
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'Error al guardar usuario');
      }

      setMensaje(resultado.mensaje || 'Usuario guardado correctamente.');
      setUsuarioFormulario(usuarioVacio);
      setUsuarioEditando(null);
      await cargarDatos();

    } catch (error) {
      setMensaje(error.message);
    }
  }

  function editarUsuario(usuario) {
    setUsuarioEditando(usuario.id);

    setUsuarioFormulario({
      nombre: usuario.nombre || '',
      apellido: usuario.apellido || '',
      correo: usuario.correo || '',
      password: '',
      id_rol: String(usuario.id_rol || 2)
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelarUsuario() {
    setUsuarioFormulario(usuarioVacio);
    setUsuarioEditando(null);
  }

  async function desactivarUsuario(id) {
    if (Number(id) === 1) {
      setMensaje('No se puede desactivar al administrador principal.');
      return;
    }

    if (!window.confirm('¿Deseas desactivar este usuario?')) return;

    try {
      const respuesta = await fetchConToken(`${API}/usuarios/${id}`, {
        method: 'DELETE'
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'No se pudo desactivar el usuario');
      }

      setMensaje(resultado.mensaje);
      await cargarDatos();

    } catch (error) {
      setMensaje(error.message);
    }
  }

  async function reactivarUsuario(id) {
    try {
      const respuesta = await fetchConToken(`${API}/usuarios/${id}/reactivar`, {
        method: 'PATCH'
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'No se pudo reactivar el usuario');
      }

      setMensaje(resultado.mensaje);
      await cargarDatos();

    } catch (error) {
      setMensaje(error.message);
    }
  }

  // VENTAS
  async function registrarVenta(e) {
    e.preventDefault();
    setMensaje('');

    const productoSeleccionado = productos.find(
      p => Number(p.id) === Number(ventaProducto)
    );

    const cantidad = Number(ventaCantidad);

    if (!productoSeleccionado) {
      setMensaje('Selecciona un producto válido');
      return;
    }

    if (
      !Number.isInteger(cantidad) ||
      cantidad <= 0 ||
      cantidad > Number(productoSeleccionado.stock)
    ) {
      setMensaje('La cantidad no es válida o supera el stock disponible.');
      return;
    }

    try {
      const respuesta = await fetchConToken(`${API}/ventas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productos: [
            {
              id_producto: Number(ventaProducto),
              cantidad
            }
          ]
        })
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(resultado.mensaje || 'Error al registrar venta');
      }

      setMensaje(resultado.mensaje);
      setVentaProducto('');
      setVentaCantidad(1);
      await cargarDatos();

    } catch (error) {
      setMensaje(error.message);
    }
  }

  // REPORTES PDF
  function generarReporte() {
    const documento = new jsPDF();

    documento.setFontSize(18);
    documento.text('TIENDA DE ROPA', 14, 18);

    documento.setFontSize(11);
    documento.text('Reporte de ventas', 14, 27);

    autoTable(documento, {
      startY: 35,
      head: [['ID', 'Fecha', 'Usuario', 'Total']],
      body: ventas.map(v => [
        v.id,
        new Date(v.fecha).toLocaleDateString(),
        `${v.nombre || ''} ${v.apellido || ''}`,
        `Bs ${Number(v.total).toFixed(2)}`
      ])
    });

    documento.save('reporte_ventas.pdf');
  }

  // CÁLCULOS DEL SISTEMA
  const totalVentas = ventas.reduce(
    (total, venta) => total + Number(venta.total || 0),
    0
  );

  const productoSeleccionado = productos.find(
    producto => Number(producto.id) === Number(ventaProducto)
  );

  const unidades = productos.reduce(
    (total, producto) => total + Number(producto.stock || 0),
    0
  );

  const valor = productos.reduce(
    (total, producto) =>
      total + Number(producto.precio || 0) * Number(producto.stock || 0),
    0
  );

  const productosBajoStock = productos.filter(
    producto => Number(producto.stock) <= 5
  );

  const productosPorCategoria = categorias.map(categoria => ({
    nombre: categoria.nombre,
    cantidad: productos.filter(
      producto => Number(producto.id_categoria) === Number(categoria.id)
    ).length
  }));

  const maxProductos = Math.max(
    1,
    ...productosPorCategoria.map(categoria => categoria.cantidad)
  );

  const paginaActual = opcionesVisibles.find(opcion => opcion.id === pagina);

  function cambiarPagina(id) {
    setPagina(id);
    setMensaje('');
  }
    if (restaurandoSesion) {
      return <div style={estilos.cargandoSesion}>Verificando sesión...</div>;
    }

    // SI NO HAY SESIÓN, MOSTRAR LOGIN
  if (!usuarioActual) {
    return (
      <Login
        onLogin={(usuario) => {
          setUsuarioActual(usuario);
          setPagina('inicio');
        }}
      />
    );
  }

  return (
    <div className="app-shell" style={estilos.aplicacion}>
      {/* MENÚ LATERAL */}
      <aside className="app-sidebar" style={estilos.sidebar}>
        <div style={estilos.marca}>
          <div style={estilos.logo}>TR</div>
          <div style={estilos.textoMarca}>
            <strong>Tienda de Ropa</strong>
            <span>Sistema de Gestión</span>
          </div>
        </div>

        <nav style={estilos.menu}>
          {opcionesVisibles.map(opcion => (
            <button
              key={opcion.id}
              onClick={() => cambiarPagina(opcion.id)}
              style={{
                ...estilos.opcion,
                ...(pagina === opcion.id ? estilos.opcionActiva : {})
              }}
            >
              <span>{opcion.icono}</span>
              {opcion.nombre}
            </button>
          ))}
        </nav>

        <div style={estilos.footer}>
          <strong>{usuarioActual.nombre} {usuarioActual.apellido}</strong>
          <span>
            {esAdministrador ? 'Administrador' : 'Vendedor'}
          </span>

          <button
            style={estilos.botonCerrar}
            onClick={async () => {
              try {
                const respuesta = await fetchConToken(`${API}/auth/logout`, {
                  method: 'POST'
                });

                if (!respuesta.ok) {
                  console.error('No se pudo registrar el cierre de sesión.');
                }
              } catch (error) {
                console.error('Error al cerrar sesión:', error);
              } finally {
                sessionStorage.removeItem('token');
                setUsuarioActual(null);
                setPagina('inicio');
                setMensaje('');
              }
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="app-content" style={estilos.contenido}>
        <header style={estilos.encabezado}>
          <div>
            <span style={estilos.migas}>TIENDA DE ROPA / SISTEMA</span>
            <h1 style={estilos.titulo}>
              {paginaActual?.nombre || 'Inicio'}
            </h1>
          </div>

          <div style={estilos.usuario}>
            <strong>{usuarioActual.nombre} {usuarioActual.apellido}</strong>
            <span>{esAdministrador ? 'Administrador' : 'Vendedor'}</span>
          </div>
        </header>

        {mensaje && (
          <div style={estilos.mensaje}>
            {mensaje}
            <button
              onClick={() => setMensaje('')}
              style={estilos.cerrarMensaje}
            >
              ×
            </button>
          </div>
        )}

        {cargando && (
          <p style={estilos.textoCargando}>Cargando información...</p>
        )}

        <Inicio
          pagina={pagina}
          productos={productos}
          unidades={unidades}
          valor={valor}
          categorias={categorias}
          productosBajoStock={productosBajoStock}
          totalVentas={totalVentas}
          productosPorCategoria={productosPorCategoria}
          maxProductos={maxProductos}
        />
        <Productos
          pagina={pagina}
          esAdministrador={esAdministrador}
          guardar={guardar}
          formulario={formulario}
          cambiar={cambiar}
          editando={editando}
          cancelar={cancelar}
          categorias={categorias}
          productos={productos}
          editar={editar}
          eliminar={eliminar}
        />
        <Categorias
          pagina={pagina}
          esAdministrador={esAdministrador}
          guardarCategoria={guardarCategoria}
          categoriaFormulario={categoriaFormulario}
          setCategoriaFormulario={setCategoriaFormulario}
          categoriaEditando={categoriaEditando}
          cancelarCategoria={cancelarCategoria}
          categorias={categorias}
          editarCategoria={editarCategoria}
          eliminarCategoria={eliminarCategoria}
        />
        <Ventas
          pagina={pagina}
          registrarVenta={registrarVenta}
          productos={productos}
          ventaProducto={ventaProducto}
          setVentaProducto={setVentaProducto}
          ventaCantidad={ventaCantidad}
          setVentaCantidad={setVentaCantidad}
          productoSeleccionado={productoSeleccionado}
          ventas={ventas}
        />
        <Reportes
          pagina={pagina}
          ventas={ventas}
          totalVentas={totalVentas}
          productos={productos}
          generarReporte={generarReporte}
        />
        <Usuarios
          pagina={pagina}
          esAdministrador={esAdministrador}
          guardarUsuario={guardarUsuario}
          usuarioFormulario={usuarioFormulario}
          cambiarUsuario={cambiarUsuario}
          usuarioEditando={usuarioEditando}
          seguridadUsuario={seguridadUsuario}
          cancelarUsuario={cancelarUsuario}
          usuarios={usuarios}
          editarUsuario={editarUsuario}
          desactivarUsuario={desactivarUsuario}
          reactivarUsuario={reactivarUsuario}
        />
        <Actividad
          pagina={pagina}
          esAdministrador={esAdministrador}
          registros={registros}
        />

      </main>
    </div>
  );
}
