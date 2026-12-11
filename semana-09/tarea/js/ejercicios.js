const API_URL = "https://fakestoreapi.com/products";
const estado = document.querySelector("#estado");
const contenido = document.querySelector("#contenido");
const filtroCategoria = document.querySelector("#filtro-categoria");
const listaProductos = document.querySelector("#productos");
const listaTopCinco = document.querySelector("#top-cinco");
const resumen = document.querySelector("#resumen");

async function obtenerProductos() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`La solicitud falló: HTTP ${response.status}`);
  }

  return response.json();
}

function adaptarProductos(productos) {
  return productos.map((producto) => ({
    nombre: producto.title,
    precio: producto.price,
    categoria: producto.category,
    imagen: producto.image,
  }));
}

function crearElemento(etiqueta, texto, clase) {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;

  if (clase) {
    elemento.className = clase;
  }

  return elemento;
}

function crearTarjeta(producto) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "product-card";

  const imagen = document.createElement("img");
  imagen.src = producto.imagen;
  imagen.alt = producto.nombre;
  imagen.loading = "lazy";

  tarjeta.append(
    imagen,
    crearElemento("h3", producto.nombre),
    crearElemento("p", `Precio: $${producto.precio.toFixed(2)}`),
    crearElemento("p", `Categoría: ${producto.categoria}`),
  );

  return tarjeta;
}

function poblarFiltro(productos) {
  const categorias = [...new Set(productos.map((producto) => producto.categoria))]
    .sort((a, b) => a.localeCompare(b));

  categorias.forEach((categoria) => {
    const opcion = document.createElement("option");
    opcion.value = categoria;
    opcion.textContent = categoria;
    filtroCategoria.append(opcion);
  });
}

function renderizar(productos) {
  const categoriaSeleccionada = filtroCategoria.value;
  const filtrados = productos.filter(
    (producto) =>
      !categoriaSeleccionada || producto.categoria === categoriaSeleccionada,
  );
  const topCinco = [...filtrados]
    .sort((a, b) => b.precio - a.precio)
    .slice(0, 5);
  const precioPromedio =
    filtrados.reduce((total, producto) => total + producto.precio, 0) /
    (filtrados.length || 1);

  listaProductos.replaceChildren(...filtrados.map(crearTarjeta));
  listaTopCinco.replaceChildren(
    ...topCinco.map((producto) =>
      crearElemento(
        "li",
        `${producto.nombre} — $${producto.precio.toFixed(2)}`,
      ),
    ),
  );
  resumen.textContent =
    filtrados.length > 0
      ? `${filtrados.length} productos. Precio promedio: $${precioPromedio.toFixed(2)}.`
      : "No hay productos para esta categoría.";
}

async function iniciar() {
  try {
    const datosOriginales = await obtenerProductos();
    console.log("Datos recibidos de Fake Store API:", datosOriginales);

    const productos = adaptarProductos(datosOriginales);
    console.log("Datos adaptados:", productos);

    poblarFiltro(productos);
    filtroCategoria.addEventListener("change", () => renderizar(productos));
    renderizar(productos);
    contenido.hidden = false;
    estado.hidden = true;
  } catch (error) {
    estado.classList.add("error");
    estado.textContent = `No se pudieron cargar los productos. ${error.message}`;
  }
}

iniciar();
