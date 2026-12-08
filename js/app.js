const STORAGE_KEY = "marcapro_carrito";
const DATA_URL = "data/productos.json";

let productos = [];
let carrito = cargarCarrito();

function cargarCarrito() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    return guardado ? JSON.parse(guardado) : [];
  } catch (error) {
    console.error("No se pudo leer el carrito guardado:", error);
    return [];
  }
}

function guardarCarrito() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

async function obtenerProductos() {
  const grid = document.getElementById("products-grid");
  if (grid) {
    grid.innerHTML = "<p>Cargando productos...</p>";
  }

  try {
    const respuesta = await fetch(DATA_URL);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}`);
    }
    const datos = await respuesta.json();
    return Array.isArray(datos) ? datos : [];
  } catch (error) {
    console.error("Error al cargar productos desde la API/JSON:", error);
    if (grid) {
      grid.innerHTML = "<p>No se pudieron cargar los productos en este momento.</p>";
    }
    return [];
  }
}

function agregarProducto(idProducto) {
  const productoEncontrado = productos.find((item) => item.id === idProducto);
  if (!productoEncontrado) return;

  const existente = carrito.find((item) => item.id === idProducto);
  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({
      id: productoEncontrado.id,
      nombre: productoEncontrado.nombre,
      precio: productoEncontrado.precio,
      cantidad: 1
    });
  }

  guardarCarrito();
  actualizarResumenCarrito();
  renderizarCarrito();
}

function cambiarCantidad(idProducto, delta) {
  const index = carrito.findIndex((item) => item.id === idProducto);
  if (index === -1) return;

  carrito[index].cantidad += delta;
  if (carrito[index].cantidad <= 0) {
    carrito.splice(index, 1);
  }

  guardarCarrito();
  actualizarResumenCarrito();
  renderizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  guardarCarrito();
  actualizarResumenCarrito();
  renderizarCarrito();
}

function actualizarResumenCarrito() {
  const countEl = document.getElementById("cart-count");
  const totalEl = document.getElementById("cart-total");
  if (!countEl || !totalEl) return;

  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalDinero = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  countEl.textContent = totalUnidades;
  totalEl.textContent = `$${totalDinero.toFixed(2)}`;
}

function renderizarCarrito() {
  const contenedor = document.getElementById("cart-items-list");
  if (!contenedor) return;

  if (carrito.length === 0) {
    contenedor.innerHTML = "<p>Tu carrito está vacío.</p>";
    return;
  }

  contenedor.innerHTML = carrito
    .map(
      (item) => `
        <div class="cart-item-row">
          <div>
            <strong>${item.nombre}</strong>
            <span> — $${Number(item.precio).toFixed(2)} c/u</span>
          </div>
          <div class="cart-item-actions">
            <button type="button" class="btn-mini" data-action="restar" data-id="${item.id}">-</button>
            <span><strong>${item.cantidad}</strong></span>
            <button type="button" class="btn-mini" data-action="sumar" data-id="${item.id}">+</button>
            <span>Subtotal: <strong>$${(item.precio * item.cantidad).toFixed(2)}</strong></span>
          </div>
        </div>
      `
    )
    .join("");
}

function renderizarCatalogo(lista) {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  if (lista.length === 0) {
    grid.innerHTML = "<p>No hay productos disponibles.</p>";
    return;
  }

  grid.innerHTML = lista
    .map(
      (producto) => `
        <article class="product-card" data-id="${producto.id}">
          <h3>${producto.nombre}</h3>
          <p>${producto.descripcion}</p>
          <span class="price">$${Number(producto.precio).toFixed(2)}</span>
          <button type="button" class="btn-secondary" data-add-id="${producto.id}">
            Agregar
          </button>
        </article>
      `
    )
    .join("");
}

function configurarEventos() {
  const grid = document.getElementById("products-grid");
  if (grid) {
    grid.addEventListener("click", (evento) => {
      const boton = evento.target.closest("[data-add-id]");
      if (!boton) return;

      const idProducto = Number(boton.dataset.addId);
      agregarProducto(idProducto);
    });
  }

  const cartList = document.getElementById("cart-items-list");
  if (cartList) {
    cartList.addEventListener("click", (evento) => {
      const boton = evento.target.closest("[data-action]");
      if (!boton) return;

      const idProducto = Number(boton.dataset.id);
      if (boton.dataset.action === "sumar") cambiarCantidad(idProducto, 1);
      if (boton.dataset.action === "restar") cambiarCantidad(idProducto, -1);
    });
  }

  const clearBtn = document.getElementById("clear-cart-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", vaciarCarrito);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  configurarEventos();
  actualizarResumenCarrito();
  renderizarCarrito();
  productos = await obtenerProductos();
  renderizarCatalogo(productos);
});