const productos = [
    { id: 1, nombre: 'Arduino UNO R3', precio: 179.99, imagen: 'proyecto-final/imagenes/arduino.png' },
    { id: 2, nombre: 'Raspberry pi Pico', precio: 449.99, imagen: 'proyecto-final/imagenes/raspberry.webp' },
    { id: 3, nombre: 'ESP-32 Cam', precio: 339.99, imagen: 'proyecto-final/imagenes/esp32.webp' },
    { id: 4, nombre: 'Protoboard 830pts', precio: 99.99, imagen: 'proyecto-final/imagenes/protoboard.webp' },
    { id: 5, nombre: 'Sensor infrarrojo FC-51', precio: 14.99, imagen: 'proyecto-final/imagenes/FC-51.webp' },
    { id: 6, nombre: 'Jumpers Dupond variados', precio: 124.99, imagen: 'proyecto-final/imagenes/jumpers.webp' }
];

let carrito = [];
let pasoActual = 1;

const gridProductos = document.getElementById("productos-grid");
const contadorCarritoTxt = document.getElementById("contador-carrito");
const modalCarrito = document.getElementById("modal-carrito");
const listaCarritoContenedor = document.getElementById("lista-carrito");
const totalCarritoTxt = document.getElementById("total-carrito");

const btnIconoCarrito = document.getElementById("icono-carrito");
const btnCerrarCarrito = document.getElementById("btn-cerrar-carrito");
const btnProcederPago = document.getElementById("btn-proceder");
const seccionTienda = document.getElementById("catalogo");
const seccionPago = document.getElementById("seccion-pago");

const formularioPago = document.getElementById("formulario-pago");
const mensajeExitoBloque = document.getElementById("mensaje-exito");
const btnVolverTienda = document.getElementById("btn-volver-tienda");

function renderizarCatalogo() {
    gridProductos.innerHTML = "";
    
    for (let i = 0; i < productos.length; i++) {
        const prod = productos[i];
        
        let estaEnCarrito = false;
        for (let j = 0; j < carrito.length; j++) {
            if (carrito[j].id === prod.id) {
                estaEnCarrito = true;
            }
        }

        const articulo = document.createElement("article");
        articulo.classList.add("tarjeta-producto");
        if (estaEnCarrito) {
            articulo.classList.add("en-carrito");
        }

        articulo.innerHTML = `
            <img src="${prod.imagen}" alt="${prod.nombre}">
            <h3>${prod.nombre}</h3>
            <p class="precio">$${prod.precio}</p>
            <button class="btn-primario" onclick="agregarAlCarrito(${prod.id})">
                ${estaEnCarrito ? 'Agregado ✓' : 'Agregar al carrito'}
            </button>
        `;
        
        gridProductos.appendChild(articulo);
    }
}

function agregarAlCarrito(id) {
    let productoEncontrado = null;
    for (let i = 0; i < productos.length; i++) {
        if (productos[i].id === id) {
            productoEncontrado = productos[i];
        }
    }

    let existeEnCarrito = null;
    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].id === id) {
            existeEnCarrito = carrito[i];
        }
    }

    if (existeEnCarrito) {
        existeEnCarrito.cantidad++;
    } else {
        carrito.push({
            id: productoEncontrado.id,
            nombre: productoEncontrado.nombre,
            precio: productoEncontrado.precio,
            imagen: productoEncontrado.imagen,
            cantidad: 1
        });
    }

    actualizarCarrito();
    renderizarCatalogo();
}

function eliminarDelCarrito(id) {
    let nuevoCarrito = [];
    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].id !== id) {
            nuevoCarrito.push(carrito[i]);
        }
    }
    carrito = nuevoCarrito;
    
    actualizarCarrito();
    renderizarCatalogo();
    
    if (pasoActual === 1) {
        renderizarResumenPaso1();
    }
}

function calcularTotal() {
    let total = 0;
    for (let i = 0; i < carrito.length; i++) {
        total = total + (carrito[i].precio * carrito[i].cantidad);
    }
    return total;
}

function actualizarCarrito() {
    let cuentaArticulos = 0;
    for (let i = 0; i < carrito.length; i++) {
        cuentaArticulos = cuentaArticulos + carrito[i].cantidad;
    }
    contadorCarritoTxt.textContent = cuentaArticulos;

    listaCarritoContenedor.innerHTML = "";
    for (let i = 0; i < carrito.length; i++) {
        const item = carrito[i];
        const divItem = document.createElement("div");
        divItem.classList.add("item-carrito");
        divItem.innerHTML = `
            <div>
                <p><strong>${item.nombre}</strong> (x${item.cantidad})</p>
                <p>$${item.precio * item.cantidad}</p>
            </div>
            <button class="btn-eliminar" onclick="eliminarDelCarrito(${item.id})">Eliminar</button>
        `;
        listaCarritoContenedor.appendChild(divItem);
    }

    totalCarritoTxt.textContent = calcularTotal();
}

function mostrarPaso(numeroPaso) {
    for (let i = 1; i <= 4; i++) {
        const bloque = document.getElementById("bloque-paso" + i);
        const indicador = document.getElementById("ind-paso" + i);
        
        if (i === numeroPaso) {
            bloque.classList.remove("oculto");
            indicador.classList.add("activo");
        } else {
            bloque.classList.add("oculto");
            indicador.classList.remove("activo");
        }
    }
}

function renderizarResumenPaso1() {
    const contenedor = document.getElementById("pago-resumen-productos");
    contenedor.innerHTML = "";
    
    for (let i = 0; i < carrito.length; i++) {
        const item = carrito[i];
        const p = document.createElement("p");
        p.textContent = `${item.nombre} x${item.cantidad} - $${item.precio * item.cantidad}`;
        contenedor.appendChild(p);
    }
    document.getElementById("pago-total-paso1").textContent = calcularTotal();
}

function validarPaso(paso) {
    // limpia bordes y textos de error viejos
    const erroresPrevios = document.querySelectorAll(".error-texto");
    erroresPrevios.forEach(err => err.textContent = "");
    const inputsPrevios = document.querySelectorAll("#formulario-pago input");
    inputsPrevios.forEach(inp => inp.style.borderColor = "");

    if (paso === 1) {
        if (carrito.length === 0) {
            alert("Tu carrito esta vacio, agrega productos antes de proceder.");
            return false;
        }
        return true;
    }

    if (paso === 2) {
        let esValido = true;
        const nombre = document.getElementById("envio-nombre");
        const correo = document.getElementById("envio-correo");
        const direccion = document.getElementById("envio-direccion");

        if (nombre.value.trim().length < 3) {
            nombre.nextElementSibling.textContent = "el nombre debe tener al menos 3 caracteres";
            nombre.style.borderColor = "red";
            esValido = false;
        }
        if (!correo.value.includes("@") || !correo.value.includes(".")) {
            correo.nextElementSibling.textContent = "el correo debe contener @ y un punto .";
            correo.style.borderColor = "red";
            esValido = false;
        }
        if (direccion.value.trim() === "") {
            direccion.nextElementSibling.textContent = "la direccion de envio no puede estar vacia";
            direccion.style.borderColor = "red";
            esValido = false;
        }
        return esValido;
    }

    if (paso === 3) {
        const metodoTarjeta = document.getElementById("tarjeta").checked;
        if (metodoTarjeta === true) {
            let esValido = true;
            const numTarjeta = document.getElementById("tarjeta-numero");
            const vence = document.getElementById("tarjeta-vence");
            const cvv = document.getElementById("tarjeta-cvv");

            if (numTarjeta.value.trim().length < 16) {
                numTarjeta.nextElementSibling.textContent = "ingresa los 16 digitos de la tarjeta";
                numTarjeta.style.borderColor = "red";
                esValido = false;
            }
            if (vence.value.trim() === "") {
                vence.nextElementSibling.textContent = "campo requerido";
                vence.style.borderColor = "red";
                esValido = false;
            }
            if (cvv.value.trim().length < 3) {
                cvv.nextElementSibling.textContent = "cvv invalido";
                cvv.style.borderColor = "red";
                esValido = false;
            }
            return esValido;
        }
        return true;
    }

    return true;
}

function construirRevisionFinal() {
    const listaFinal = document.getElementById("final-lista-productos");
    listaFinal.innerHTML = "";
    
    for (let i = 0; i < carrito.length; i++) {
        const item = carrito[i];
        const p = document.createElement("p");
        p.textContent = `${item.nombre} (x${item.cantidad}) - $${item.precio * item.cantidad}`;
        listaFinal.appendChild(p);
    }

    document.getElementById("final-total").textContent = calcularTotal();
    document.getElementById("final-nombre").textContent = document.getElementById("envio-nombre").value;
    document.getElementById("final-correo").textContent = document.getElementById("envio-correo").value;
    document.getElementById("final-direccion").textContent = document.getElementById("envio-direccion").value;

    let metodoSeleccionado = "Tarjeta de credito";
    if (document.getElementById("cheques").checked) {
        metodoSeleccionado = "Cuenta de cheques";
    }
    document.getElementById("final-metodo").textContent = metodoSeleccionado;
}

btnIconoCarrito.addEventListener("click", () => {
    modalCarrito.classList.remove("oculto");
});

btnCerrarCarrito.addEventListener("click", () => {
    modalCarrito.classList.add("oculto");
});

btnProcederPago.addEventListener("click", () => {
    if (validarPaso(1)) {
        modalCarrito.classList.add("oculto");
        seccionTienda.classList.add("oculto");
        seccionPago.classList.remove("oculto");
        pasoActual = 2;
        mostrarPaso(pasoActual);
    }
});

document.getElementById("btn-paso1-siguiente").addEventListener("click", () => {
    if (validarPaso(1)) { pasoActual = 2; mostrarPaso(pasoActual); }
});

document.getElementById("btn-paso2-siguiente").addEventListener("click", () => {
    if (validarPaso(2)) { pasoActual = 3; mostrarPaso(pasoActual); }
});

document.getElementById("btn-paso3-siguiente").addEventListener("click", () => {
    if (validarPaso(3)) { 
        pasoActual = 4; 
        construirRevisionFinal(); 
        mostrarPaso(pasoActual); 
    }
});

document.getElementById("btn-paso2-atras").addEventListener("click", () => {
    seccionPago.classList.add("oculto");
    seccionTienda.classList.remove("oculto");
    pasoActual = 1;
});

document.getElementById("btn-paso3-atras").addEventListener("click", () => {
    pasoActual = 2; mostrarPaso(pasoActual);
});

document.getElementById("btn-paso4-atras").addEventListener("click", () => {
    pasoActual = 3; mostrarPaso(pasoActual);
});

const radioTarjeta = document.querySelector('#tarjeta');
const radioChecks  = document.querySelector('#cheques');
const camposTarjeta = document.querySelector('#contenedor-campos-tarjeta');

radioTarjeta.addEventListener('change', function() {
    camposTarjeta.style.display = 'block';
});

radioChecks.addEventListener('change', function() {
    camposTarjeta.style.display = 'none';
});

formularioPago.addEventListener("submit", function(e) {
    e.preventDefault();
    
    carrito = [];
    actualizarCarrito();
    renderizarCatalogo();
    
    document.getElementById("bloque-paso4").classList.add("oculto");
    mensajeExitoBloque.classList.remove("oculto");
});

btnVolverTienda.addEventListener("click", () => {
    mensajeExitoBloque.classList.add("oculto");
    seccionPago.classList.add("oculto");
    seccionTienda.classList.remove("oculto");
    formularioPago.reset();
    camposTarjeta.style.display = 'block';
    pasoActual = 1;
});

renderizarCatalogo();