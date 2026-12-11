
/* =================================
   TIENDA.SDN - CARGA DE SECCIONES
================================= */

const secciones = [
    { id: "header", archivo: "header.html" },
    { id: "hero", archivo: "hero.html" },
    { id: "envios", archivo: "envios.html" },
    { id: "colecciones", archivo: "colecciones.html" },
    { id: "redes", archivo: "redes.html" },
    { id: "footer", archivo: "footer.html" }
];

async function cargarSecciones() {

    for (const seccion of secciones) {

        try {

            const respuesta = await fetch(
                `secciones/${seccion.archivo}`
            );

            if (!respuesta.ok) {
                throw new Error(seccion.archivo);
            }

            const contenido = await respuesta.text();

            const contenedor = document.getElementById(seccion.id);

            if (contenedor) {
                contenedor.innerHTML = contenido;
            }

        } catch (error) {

            console.error(
                "Error al cargar la sección:",
                error
            );

        }

    }

    actualizarCarrito();
    iniciarHomeSDN();

}

cargarSecciones();


/* =================================
   MENÚ HAMBURGUESA
================================= */

document.addEventListener("click", function(event) {

    const boton = event.target.closest(".hamburguesa-sdn");

    if (!boton) return;

    const menu = document.querySelector("#menu-principal");

    if (!menu) return;

    const abierto = menu.classList.toggle("menu-abierto");

    boton.classList.toggle("activo", abierto);

    boton.setAttribute("aria-expanded", abierto);

    boton.setAttribute(
        "aria-label",
        abierto ? "Cerrar menú" : "Abrir menú"
    );

});


/* =================================
   CARRITO - DATOS
================================= */

let carrito = [];

try {

    carrito = JSON.parse(
        localStorage.getItem("carritoSDN")
    ) || [];

} catch (error) {

    carrito = [];

}


function guardarCarrito() {

    localStorage.setItem(
        "carritoSDN",
        JSON.stringify(carrito)
    );

}


/* =================================
   CARRITO - ABRIR
================================= */

function abrirCarrito() {

    const panel = document.querySelector("#carrito-panel");
    const overlay = document.querySelector("#carrito-overlay");

    if (panel) {
        panel.classList.add("abierto");
    }

    if (overlay) {
        overlay.classList.add("abierto");
    }

}


function cerrarCarrito() {

    const panel = document.querySelector("#carrito-panel");
    const overlay = document.querySelector("#carrito-overlay");

    if (panel) {
        panel.classList.remove("abierto");
    }

    if (overlay) {
        overlay.classList.remove("abierto");
    }

}


/* =================================
   ABRIR Y CERRAR CARRITO
================================= */

document.addEventListener("click", function(event) {

    const botonAbrir = event.target.closest("#abrir-carrito");

    const botonCerrar = event.target.closest("#cerrar-carrito");

    const overlay = event.target.closest("#carrito-overlay");

    if (botonAbrir) {

        event.preventDefault();

        abrirCarrito();

    }

    if (botonCerrar || overlay) {

        cerrarCarrito();

    }

});


/* =================================
   CERRAR CON ESCAPE
================================= */

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        cerrarCarrito();

    }

});


/* =================================
   AGREGAR PRODUCTOS AL CARRITO
================================= */

document.addEventListener("click", function(event) {

    const boton = event.target.closest("#agregar-carrito");

    if (!boton) return;

    const id = boton.dataset.id;
    const nombre = boton.dataset.nombre;
    const precio = Number(boton.dataset.precio);
    const imagen = boton.dataset.imagen;

    if (!id || !nombre) {

        console.error("Faltan datos del producto.");

        return;

    }

    const productoExistente = carrito.find(
        producto => producto.id === id
    );

    if (productoExistente) {

        productoExistente.cantidad++;

    } else {

        carrito.push({

            id: id,
            nombre: nombre,
            precio: precio,
            imagen: imagen,
            cantidad: 1

        });

    }

    guardarCarrito();

    actualizarCarrito();

    /* ABRIR AUTOMÁTICAMENTE EL CARRITO */

    abrirCarrito();

});


/* =================================
   ACTUALIZAR CARRITO
================================= */

function actualizarCarrito() {

    const contador = document.querySelector("#contador-carrito");

    const cantidadTexto = document.querySelector("#carrito-cantidad");

    const contenedor = document.querySelector("#carrito-productos");

    const carritoVacio = document.querySelector("#carrito-vacio");

    const pie = document.querySelector("#carrito-pie");

    const totalTexto = document.querySelector("#carrito-total");


    /* CANTIDAD TOTAL */

    const cantidadTotal = carrito.reduce(
        (total, producto) => total + producto.cantidad,
        0
    );


    /* CONTADOR DEL HEADER */

    if (contador) {

        contador.textContent = cantidadTotal;

    }


    /* TEXTO DE CANTIDAD */

    if (cantidadTexto) {

        cantidadTexto.textContent =
            cantidadTotal === 1
                ? "1 PRODUCTO"
                : `${cantidadTotal} PRODUCTOS`;

    }


    /* SI NO EXISTE EL CONTENEDOR, DETENER */

    if (!contenedor) return;


    /* CARRITO VACÍO */

    if (carritoVacio) {

        carritoVacio.style.display =
            carrito.length === 0 ? "flex" : "none";

    }


    /* PIE DEL CARRITO */

    if (pie) {

        pie.style.display =
            carrito.length === 0 ? "none" : "block";

    }


    /* LIMPIAR PRODUCTOS */

    contenedor.innerHTML = "";


    /* MOSTRAR PRODUCTOS */

    carrito.forEach(producto => {

        const precioTexto = producto.precio > 0

            ? producto.precio.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
                maximumFractionDigits: 0
            })

            : "Precio a consultar";


        const item = document.createElement("div");

        item.className = "carrito-item";


        item.innerHTML = `

            <img
                src="${producto.imagen}"
                alt="${producto.nombre}"
            >

            <div class="carrito-item-info">

                <h3>${producto.nombre}</h3>

                <p>${precioTexto}</p>

                <div class="carrito-controles">

                    <button
                        type="button"
                        data-accion="restar"
                        data-id="${producto.id}"
                        aria-label="Disminuir cantidad"
                    >
                        −
                    </button>

                    <span>${producto.cantidad}</span>

                    <button
                        type="button"
                        data-accion="sumar"
                        data-id="${producto.id}"
                        aria-label="Aumentar cantidad"
                    >
                        +
                    </button>

                </div>

            </div>

            <button
                type="button"
                class="carrito-eliminar"
                data-accion="eliminar"
                data-id="${producto.id}"
                aria-label="Eliminar producto"
            >

                <i class="bi bi-trash3"></i>

            </button>

        `;


        contenedor.appendChild(item);

    });


    /* VERIFICAR PRECIOS PENDIENTES */

    const hayPreciosPendientes = carrito.some(
        producto => producto.precio <= 0
    );


    /* CALCULAR SUBTOTAL */

    const subtotal = carrito.reduce(
        (total, producto) =>
            total + producto.precio * producto.cantidad,
        0
    );


    /* ACTUALIZAR TOTAL */

    if (totalTexto) {

        totalTexto.textContent = hayPreciosPendientes

            ? "A consultar"

            : subtotal.toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
                maximumFractionDigits: 0
            });

    }

}

/* =================================
   SUMAR, RESTAR Y ELIMINAR
================================= */

document.addEventListener("click", function(event) {

    const boton = event.target.closest("[data-accion]");

    if (!boton) return;

    const accion = boton.dataset.accion;

    const id = boton.dataset.id;

    const producto = carrito.find(
        item => item.id === id
    );

    if (!producto) return;


    /* SUMAR */

    if (accion === "sumar") {

        producto.cantidad++;

    }


    /* RESTAR */

    if (accion === "restar") {

        producto.cantidad--;

        if (producto.cantidad <= 0) {

            carrito = carrito.filter(
                item => item.id !== id
            );

        }

    }


    /* ELIMINAR */

    if (accion === "eliminar") {

        carrito = carrito.filter(
            item => item.id !== id
        );

    }


    guardarCarrito();

    actualizarCarrito();

});


/* =================================
   CHECKOUT - CAMBIAR DE PANTALLA
================================= */

document.addEventListener("click", function(event) {

    const botonFinalizar = event.target.closest("#finalizar-pedido");

    const botonVolver = event.target.closest("#volver-carrito");


    /* FINALIZAR PEDIDO */

    if (botonFinalizar) {

        if (carrito.length === 0) return;

        const vistaCarrito = document.querySelector("#vista-carrito");

        const vistaCheckout = document.querySelector("#vista-checkout");

        if (vistaCarrito) {
            vistaCarrito.style.display = "none";
        }

        if (vistaCheckout) {
            vistaCheckout.style.display = "block";
        }


        const cantidad = carrito.reduce(
            (total, producto) => total + producto.cantidad,
            0
        );


        const checkoutCantidad = document.querySelector("#checkout-cantidad");

        if (checkoutCantidad) {

            checkoutCantidad.textContent =
                cantidad === 1
                    ? "1 PRODUCTO"
                    : `${cantidad} PRODUCTOS`;

        }

    }


    /* VOLVER AL CARRITO */

    if (botonVolver) {

        const vistaCarrito = document.querySelector("#vista-carrito");

        const vistaCheckout = document.querySelector("#vista-checkout");

        if (vistaCheckout) {
            vistaCheckout.style.display = "none";
        }

        if (vistaCarrito) {
            vistaCarrito.style.display = "block";
        }

    }

});


/* =================================
   CHECKOUT - WHATSAPP
================================= */

document.addEventListener("submit", function(event) {

    if (event.target.id !== "formulario-checkout") return;

    event.preventDefault();

    if (carrito.length === 0) return;


    const nombre = document.querySelector("#nombre-cliente")?.value.trim() || "";

    const telefono = document.querySelector("#telefono-cliente")?.value.trim() || "";

    const direccion = document.querySelector("#direccion-cliente")?.value.trim() || "";


    /* CÓDIGO DE PEDIDO */

    const codigoPedido = Math.random()
        .toString(36)
        .substring(2, 7)
        .toUpperCase();


    /* MENSAJE */

    let mensaje = `Hola, quisiera hacer un pedido.

Quiero que me lo envíen a: ${direccion}

Nombre: ${nombre}
Teléfono: ${telefono}

--------------------------------

`;


    /* PRODUCTOS */

    carrito.forEach(producto => {

        const subtotalProducto = producto.precio > 0

            ? (
                producto.precio * producto.cantidad
            ).toLocaleString("es-AR")

            : "A consultar";


        mensaje += `${producto.cantidad} x ${producto.nombre} — ${subtotalProducto}\n`;

    });


    /* TOTAL */

    const hayPreciosPendientes = carrito.some(
        producto => producto.precio <= 0
    );


    const total = carrito.reduce(
        (suma, producto) =>
            suma + producto.precio * producto.cantidad,
        0
    );


    mensaje += `

--------------------------------

Total: ${
        hayPreciosPendientes
            ? "A consultar"
            : "$" + total.toLocaleString("es-AR")
    }

--------------------------------

Código de pedido: ${codigoPedido}`;


    /* ABRIR WHATSAPP */

    const url = `https://wa.me/5491124502887?text=${encodeURIComponent(mensaje)}`;

    window.open(url, "_blank");

});


/* =================================
   SELECTOR DE COLOR - POKER
================================= */

document.addEventListener("DOMContentLoaded", function() {

    const enlace = document.querySelector("#poker-enlace");

    const imagenFrente = document.querySelector("#poker-imagen");

    const imagenDorso = document.querySelector("#poker-imagen-dorso");

    const nombreColor = document.querySelector("#poker-color-nombre");

    const botonesColor = document.querySelectorAll(".poker-color");


    if (
        !enlace ||
        !imagenFrente ||
        !imagenDorso ||
        !nombreColor
    ) {

        return;

    }


    const variantes = {

        negro: {

            nombre: "Negro",

            frente: "imagenes/productos/pokernf.png",

            dorso: "imagenes/productos/pokerna.png"

        },

        blanco: {

            nombre: "Blanco",

            frente: "imagenes/productos/pokerbf.png",

            dorso: "imagenes/productos/pokerba.png"

        }

    };


    function seleccionarColor(color) {

        const variante = variantes[color];

        if (!variante) return;


        imagenFrente.src = variante.frente;

        imagenFrente.alt =
            `Neceser Poker ${variante.nombre} vista frontal`;


        imagenDorso.src = variante.dorso;

        imagenDorso.alt =
            `Neceser Poker ${variante.nombre} vista trasera`;


        nombreColor.textContent = variante.nombre;


        enlace.href = `producto-poker.html?color=${color}`;


        botonesColor.forEach(boton => {

            const seleccionado =
                boton.dataset.color === color;

            boton.classList.toggle("activo", seleccionado);

            boton.setAttribute("aria-pressed", seleccionado);

        });

    }


    botonesColor.forEach(boton => {

        boton.addEventListener("click", function(event) {

            event.preventDefault();

            event.stopPropagation();

            seleccionarColor(this.dataset.color);

        });

    });


    seleccionarColor("negro");

});


/* =================================
   SELECTOR DE COLOR - DAMERO
================================= */

document.addEventListener("click", function(event) {

    const botonColor = event.target.closest(".damero-color[data-color]");

    if (!botonColor) return;


    const tarjeta = botonColor.closest(".producto-card");

    if (!tarjeta) return;


    const enlace = tarjeta.querySelector("#damero-enlace");

    const imagen = tarjeta.querySelector("#damero-imagen");

    const imagenDorso = tarjeta.querySelector("#damero-imagen-dorso");

    const nombreColor = tarjeta.querySelector("#damero-color-nombre");


    const color = botonColor.dataset.color;


    const variantes = {

        negro: {

            frente: "imagenes/productos/dameronf.png",

            dorso: "imagenes/productos/damerona.png",

            nombre: "Negro"

        },

        blanco: {

            frente: "imagenes/productos/damerobf.png",

            dorso: "imagenes/productos/dameroba.png",

            nombre: "Blanco"

        }

    };


    const variante = variantes[color];

    if (!variante) return;


    if (imagen) {

        imagen.src = variante.frente;

        imagen.alt = `Neceser Damero ${variante.nombre}`;

    }


    if (imagenDorso) {

        imagenDorso.src = variante.dorso;

        imagenDorso.alt =
            `Neceser Damero ${variante.nombre} vista trasera`;

    }


    if (nombreColor) {

        nombreColor.textContent = variante.nombre;

    }


    if (enlace) {

        enlace.href = `productodamero.html?color=${color}`;

    }


    tarjeta.querySelectorAll(".damero-color").forEach(boton => {

        boton.classList.toggle(
            "activo",
            boton.dataset.color === color
        );

    });

});
(function(){
function boot(){
  const it=document.querySelector(".sdn-intro");
  if(!it||window.__sdnHero)return false;
  window.__sdnHero=true;
  const $=s=>document.querySelector(s);

  /* banner */
  $("#sdn-tape").innerHTML=Array(8).fill("NECESERES  MORRALES  BOTINEROS  ").join("");

  /* lluvia */
  const c=$("#sdn-rain"),x=c.getContext("2d"),rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
  let W,H,D=[],dpr=1;
  function rs(){dpr=devicePixelRatio||1;W=c.width=c.offsetWidth*dpr;H=c.height=c.offsetHeight*dpr;
    D=Array.from({length:Math.min(160,Math.floor(W/9))},()=>({x:Math.random()*W,y:Math.random()*H,l:(12+Math.random()*26)*dpr,v:(9+Math.random()*12)*dpr}))}
  rs();addEventListener("resize",rs);
  function f(){x.clearRect(0,0,W,H);x.lineWidth=1.2*dpr;x.strokeStyle="rgba(200,215,230,.22)";
    for(const d of D){x.beginPath();x.moveTo(d.x,d.y);x.lineTo(d.x-d.l*.18,d.y+d.l);x.stroke();
      d.y+=d.v;d.x-=d.v*.18;if(d.y>H){d.y=-d.l;d.x=Math.random()*W}if(d.x<0)d.x=W}
    if(!rm)requestAnimationFrame(f)}
  f();

  /* apertura */
  const wd=$("#sdn-wd"),tg=$("#sdn-tg"),cue=$("#sdn-cue");
  function iz(){const r=it.getBoundingClientRect(),p=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight)));
    wd.style.transform="scale("+(1+p*p*2.2)+")";
    wd.style.opacity=p>.55?Math.max(0,1-(p-.55)/.4):1;
    tg.style.opacity=Math.max(0,1-p*4);cue.style.opacity=Math.max(0,1-p*8)}
  addEventListener("scroll",iz,{passive:true});addEventListener("resize",iz);iz();

  /* productos con scroll */
  const st=$(".sdn-story"),sls=[...document.querySelectorAll(".sdn-sl")],pg=$("#sdn-pg"),ct=$("#sdn-ct"),imgs=sls.map(s=>s.querySelector("img"));
  function sc(){
    const r=st.getBoundingClientRect(),p=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight))),
          i=Math.min(2,Math.floor(p*3)),l=p*3-i;
    sls.forEach((s,k)=>s.classList.toggle("sdn-on",k===i));
    pg.style.width=p*100+"%";
    ct.textContent="0"+(i+1)+" / 03";
    imgs.forEach((im,k)=>{
      const q=k<i?1:k>i?0:Math.min(1,.4+l*3);   /* arranca 40% visible y se completa */
      im.style.clipPath="inset(0 0 "+(100-q*100)+"% 0)";
    });
  }
  addEventListener("scroll",sc,{passive:true});addEventListener("resize",sc);sc();
  return true;
}
if(!boot()){
  const o=new MutationObserver(()=>{if(boot())o.disconnect()});
  o.observe(document.documentElement,{childList:true,subtree:true});
}
})();
(function(){
function boot(){
  const st=document.querySelector(".sdn-story");
  if(!st||window.__sdnStory)return false;
  window.__sdnStory=true;

  const sls=[...document.querySelectorAll(".sdn-sl")],
        pg=document.querySelector("#sdn-pg"),
        ct=document.querySelector("#sdn-ct"),
        imgs=sls.map(s=>s.querySelector("img"));

  function sc(){
    const r=st.getBoundingClientRect();
    const p=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight))); // progreso 0 a 1
    const i=Math.min(2,Math.floor(p*3));                           // qué producto toca (0, 1 o 2)
    const l=p*3-i;                                                 // avance dentro de ese producto

    sls.forEach((s,k)=>s.classList.toggle("sdn-on",k===i));        // muestra solo el activo
    pg.style.width=p*100+"%";                                      // barra de progreso
    ct.textContent="0"+(i+1)+" / 03";                              // contador

    imgs.forEach((im,k)=>{                                         // revela la foto de arriba hacia abajo
      const q=k<i?1:k>i?0:Math.min(1,l*2.6);
      im.style.clipPath="inset(0 0 "+(100-q*100)+"% 0)";
    });
  }
  addEventListener("scroll",sc,{passive:true});
  addEventListener("resize",sc);
  sc();
  return true;
}
if(!boot()){
  const o=new MutationObserver(()=>{if(boot())o.disconnect()});
  o.observe(document.documentElement,{childList:true,subtree:true});
}
})();