var CLAVE_API_DEPORTES = "123";
var URL_BASE_API = "https://www.thesportsdb.com/api/v1/json/" + CLAVE_API_DEPORTES + "/";
var equiposCache = null;

document.addEventListener("DOMContentLoaded", function () {
    inicializarNavegacion();
    var pagina = document.body.getAttribute("data-pagina");

    if (pagina === "registro") {
        prepararRegistro();
    } else if (pagina === "login") {
        prepararLogin();
    } else if (pagina === "liga") {
        prepararLiga();
    } else if (pagina === "inicio") {
        prepararInicio();
    }
});

function obtenerUsuarioActual() {
    var texto = localStorage.getItem("usuarioActual");
    if (!texto) {
        return null;
    }
    try {
        return JSON.parse(texto);
    } catch (error) {
        console.log("error al leer usuarioActual", error);
        localStorage.removeItem("usuarioActual");
        return null;
    }
}

function guardarUsuarioActual(usuario) {
    localStorage.setItem("usuarioActual", JSON.stringify(usuario));
}

function obtenerListaUsuarios() {
    var texto = localStorage.getItem("usuarios");
    if (!texto) {
        return [];
    }
    try {
        return JSON.parse(texto);
    } catch (error) {
        console.log("error al leer usuarios", error);
        localStorage.removeItem("usuarios");
        return [];
    }
}

function guardarListaUsuarios(lista) {
    localStorage.setItem("usuarios", JSON.stringify(lista));
}

function cerrarSesion() {
    localStorage.removeItem("usuarioActual");
    window.location.href = "index.html";
}

function actualizarNombreEnMenu() {
    var spanNombre = document.getElementById("nombreUsuarioNav");
    var btnCerrar = document.getElementById("btnCerrarSesion");
    var usuario = obtenerUsuarioActual();

    if (!spanNombre || !btnCerrar) {
        return;
    }

    if (usuario) {
        spanNombre.textContent = "Hola, " + usuario.nombre;
        btnCerrar.style.display = "inline-block";
    } else {
        spanNombre.textContent = "";
        btnCerrar.style.display = "none";
    }
}

function inicializarNavegacion() {
    var btnCerrar = document.getElementById("btnCerrarSesion");
    if (btnCerrar) {
        btnCerrar.addEventListener("click", function () {
            cerrarSesion();
        });
    }
    actualizarNombreEnMenu();
}

function prepararRegistro() {
    var formulario = document.getElementById("formRegistro");
    var mensaje = document.getElementById("mensajeRegistro");

    if (!formulario) {
        return;
    }

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();

        var nombre = document.getElementById("txtNombreRegistro").value.trim();
        var correo = document.getElementById("txtCorreoRegistro").value.trim();
        var pass = document.getElementById("txtPassRegistro").value.trim();

        if (nombre === "" || correo === "" || pass === "") {
            mensaje.textContent = "Llena todos los campos.";
            mensaje.style.color = "red";
            return;
        }

        if (pass.length < 4) {
            mensaje.textContent = "La contrasena debe tener minimo 4 caracteres.";
            mensaje.style.color = "red";
            return;
        }

        var usuarios = obtenerListaUsuarios();
        var existe = false;

        for (var i = 0; i < usuarios.length; i++) {
            if (usuarios[i].correo === correo) {
                existe = true;
                break;
            }
        }

        if (existe) {
            mensaje.textContent = "Ya existe un usuario con ese correo.";
            mensaje.style.color = "red";
            return;
        }

        var nuevoUsuario = {
            nombre: nombre,
            correo: correo,
            pass: pass
        };

        usuarios.push(nuevoUsuario);
        guardarListaUsuarios(usuarios);

        mensaje.textContent = "Registro correcto, ahora puedes iniciar sesion.";
        mensaje.style.color = "green";

        formulario.reset();
    });
}

function prepararLogin() {
    var formulario = document.getElementById("formLogin");
    var mensaje = document.getElementById("mensajeLogin");

    if (!formulario) {
        return;
    }

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();

        var correo = document.getElementById("txtCorreoLogin").value.trim();
        var pass = document.getElementById("txtPassLogin").value.trim();

        if (correo === "" || pass === "") {
            mensaje.textContent = "Ingresa correo y contrasena.";
            mensaje.style.color = "red";
            return;
        }

        var usuarios = obtenerListaUsuarios();
        var encontrado = null;

        for (var i = 0; i < usuarios.length; i++) {
            if (usuarios[i].correo === correo && usuarios[i].pass === pass) {
                encontrado = usuarios[i];
                break;
            }
        }

        if (!encontrado) {
            mensaje.textContent = "Datos incorrectos.";
            mensaje.style.color = "red";
            return;
        }

        guardarUsuarioActual({
            nombre: encontrado.nombre,
            correo: encontrado.correo
        });

        mensaje.textContent = "Sesion iniciada. Redirigiendo...";
        mensaje.style.color = "green";

        setTimeout(function () {
            window.location.href = "liga.html";
        }, 800);
    });
}

function prepararInicio() {
    prepararCalculadora();
    prepararCatalogoCamisetas();
}

function prepararCalculadora() {
    var formulario = document.getElementById("formCalculadora");
    var salida = document.getElementById("resultadoPromedio");

    if (!formulario || !salida) {
        return;
    }

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();

        var goles = parseInt(document.getElementById("txtGoles").value, 10);
        var partidos = parseInt(document.getElementById("txtPartidos").value, 10);

        if (isNaN(goles) || isNaN(partidos) || partidos <= 0) {
            salida.textContent = "Ingresa datos validos.";
            salida.style.color = "red";
            return;
        }

        var promedio = goles / partidos;
        salida.textContent = "Promedio de goles por partido: " + promedio.toFixed(2);
        salida.style.color = "green";
    });
}

var catalogoCamisetas = [
    { id: 1, nombre: "Camiseta local azul", precio: 750, imagen: "imagen1.png" },
    { id: 2, nombre: "Camiseta visitante blanca", precio: 699, imagen: "imagen2.png" },
    { id: 3, nombre: "Camiseta entrenamiento", precio: 520, imagen: "imagen3.png" }
];

function obtenerCarrito() {
    var texto = localStorage.getItem("carritoCamisetas");
    if (!texto) {
        return [];
    }
    try {
        return JSON.parse(texto);
    } catch (error) {
        console.log("error carrito", error);
        localStorage.removeItem("carritoCamisetas");
        return [];
    }
}

function guardarCarrito(carrito) {
    localStorage.setItem("carritoCamisetas", JSON.stringify(carrito));
}

function prepararCatalogoCamisetas() {
    var contenedor = document.getElementById("listaCamisetas");
    var resumen = document.getElementById("resumenCarrito");

    if (!contenedor || !resumen) {
        return;
    }

    var carrito = obtenerCarrito();
    actualizarResumenCarrito(resumen, carrito);

    contenedor.innerHTML = "";

    for (var i = 0; i < catalogoCamisetas.length; i++) {
        var item = catalogoCamisetas[i];

        var tarjeta = document.createElement("div");
        tarjeta.className = "card";

        var img = document.createElement("img");
        img.src = "images/" + item.imagen;
        img.alt = item.nombre;

        var titulo = document.createElement("h3");
        titulo.textContent = item.nombre;

        var precio = document.createElement("p");
        precio.textContent = "Precio: $" + item.precio;

        var boton = document.createElement("button");
        boton.textContent = "Agregar al carrito";
        boton.setAttribute("data-id", item.id);

        boton.addEventListener("click", function () {
            var idSeleccionado = parseInt(this.getAttribute("data-id"), 10);
            var carritoActual = obtenerCarrito();
            carritoActual.push(idSeleccionado);
            guardarCarrito(carritoActual);
            actualizarResumenCarrito(resumen, carritoActual);
        });

        tarjeta.appendChild(img);
        tarjeta.appendChild(titulo);
        tarjeta.appendChild(precio);
        tarjeta.appendChild(boton);
        contenedor.appendChild(tarjeta);
    }
}

function actualizarResumenCarrito(elemento, carrito) {
    if (!carrito || carrito.length === 0) {
        elemento.textContent = "Carrito vacio.";
        return;
    }

    var total = 0;
    for (var i = 0; i < carrito.length; i++) {
        var id = carrito[i];
        for (var j = 0; j < catalogoCamisetas.length; j++) {
            if (catalogoCamisetas[j].id === id) {
                total += catalogoCamisetas[j].precio;
                break;
            }
        }
    }

    elemento.textContent = "Productos en carrito: " + carrito.length + " | Total: $" + total;
}

function prepararLiga() {
    prepararZonaPrivada();
    prepararCatalogoEquipos();
}

function prepararZonaPrivada() {
    var usuario = obtenerUsuarioActual();
    var zonaPrivada = document.getElementById("zonaPrivada");
    var zonaNoPrivada = document.getElementById("zonaNoPrivada");
    var spanNombre = document.getElementById("nombreUsuarioPrivado");

    if (!zonaPrivada || !zonaNoPrivada) {
        return;
    }

    if (usuario) {
        zonaPrivada.style.display = "block";
        zonaNoPrivada.style.display = "none";
        if (spanNombre) {
            spanNombre.textContent = usuario.nombre;
        }
        cargarEquiposFavoritos();
    } else {
        zonaPrivada.style.display = "none";
        zonaNoPrivada.style.display = "block";
    }
}

function obtenerFavoritos() {
    var texto = localStorage.getItem("equiposFavoritos");
    if (!texto) {
        return [];
    }
    try {
        return JSON.parse(texto);
    } catch (error) {
        console.log("error favoritos", error);
        localStorage.removeItem("equiposFavoritos");
        return [];
    }
}

function guardarFavoritos(lista) {
    localStorage.setItem("equiposFavoritos", JSON.stringify(lista));
}

function prepararCatalogoEquipos() {
    var boton = document.getElementById("btnCargarEquipos");
    if (!boton) {
        return;
    }

    boton.addEventListener("click", function () {
        cargarEquiposLiga();
    });
}

function cargarEquiposLiga() {
    var contenedor = document.getElementById("contenedorEquipos");
    var mensaje = document.getElementById("mensajeEquipos");

    if (!contenedor) {
        return;
    }

    contenedor.innerHTML = "Cargando equipos...";
    if (mensaje) {
        mensaje.textContent = "";
    }

    if (equiposCache) {
        mostrarEquiposEnCatalogo(equiposCache);
        return;
    }

    var urlEquipos = URL_BASE_API + "search_all_teams.php?s=Soccer&c=Spain";

    fetch(urlEquipos)
        .then(function (respuesta) {
            return respuesta.json();
        })
        .then(function (datos) {
            var equipos = datos.teams || [];
            equiposCache = equipos;
            if (equipos.length === 0) {
                contenedor.innerHTML = "No se encontraron equipos.";
                return;
            }
            mostrarEquiposEnCatalogo(equipos);
        })
        .catch(function (error) {
            console.log("error api equipos", error);
            contenedor.innerHTML = "Error al cargar equipos.";
            if (mensaje) {
                mensaje.textContent = "Ocurrio un error al contactar la api.";
            }
        });
}

function mostrarEquiposEnCatalogo(equipos) {
    var contenedor = document.getElementById("contenedorEquipos");
    var mensaje = document.getElementById("mensajeEquipos");

    if (!contenedor) {
        return;
    }

    contenedor.innerHTML = "";
    if (mensaje) {
        mensaje.textContent = "";
    }

    var favoritos = obtenerFavoritos();

    for (var i = 0; i < equipos.length; i++) {
        var equipo = equipos[i];

        var card = document.createElement("div");
        card.className = "card";

        var titulo = document.createElement("h3");
        titulo.textContent = equipo.strTeam;

        var liga = document.createElement("p");
        liga.textContent = "Liga: " + (equipo.strLeague || "");

        var estadio = document.createElement("p");
        estadio.textContent = "Estadio: " + (equipo.strStadium || "Sin dato");

        if (equipo.strTeamBadge) {
            var img = document.createElement("img");
            img.src = equipo.strTeamBadge;
            img.alt = "Escudo " + equipo.strTeam;
            card.appendChild(img);
        }

        var botonDetalle = document.createElement("button");
        botonDetalle.textContent = "Ver detalle";
        botonDetalle.setAttribute("data-id", equipo.idTeam);

        var botonFav = document.createElement("button");
        botonFav.textContent = "Agregar a favoritos";
        botonFav.setAttribute("data-id", equipo.idTeam);
        botonFav.style.display = "block";
        botonFav.style.marginTop = "5px";

        if (favoritos.indexOf(equipo.idTeam) !== -1) {
            botonFav.textContent = "Quitar de favoritos";
        }

        botonDetalle.addEventListener("click", function () {
            var id = this.getAttribute("data-id");
            mostrarDetalleEquipo(id, equipos);
        });

        botonFav.addEventListener("click", function () {
            var id = this.getAttribute("data-id");
            alternarFavorito(id);
            cargarEquiposFavoritos();
            var favs = obtenerFavoritos();
            if (favs.indexOf(id) !== -1) {
                this.textContent = "Quitar de favoritos";
            } else {
                this.textContent = "Agregar a favoritos";
            }
        });

        card.appendChild(titulo);
        card.appendChild(liga);
        card.appendChild(estadio);
        card.appendChild(botonDetalle);
        card.appendChild(botonFav);

        contenedor.appendChild(card);
    }
}

function mostrarDetalleEquipo(idEquipo, listaEquipos) {
    var panel = document.getElementById("detalleEquipo");
    if (!panel) {
        return;
    }

    var equipoEncontrado = null;
    for (var i = 0; i < listaEquipos.length; i++) {
        if (listaEquipos[i].idTeam === idEquipo) {
            equipoEncontrado = listaEquipos[i];
            break;
        }
    }

    if (!equipoEncontrado) {
        panel.innerHTML = "<p>No se encontro el equipo.</p>";
        return;
    }

    panel.innerHTML = "";

    var titulo = document.createElement("h3");
    titulo.textContent = equipoEncontrado.strTeam;

    var textoPais = document.createElement("p");
    textoPais.textContent = "Pais: " + (equipoEncontrado.strCountry || "Sin dato");

    var textoAnio = document.createElement("p");
    textoAnio.textContent = "Fundado: " + (equipoEncontrado.intFormedYear || "Sin dato");

    var textoEstadio = document.createElement("p");
    textoEstadio.textContent = "Estadio: " + (equipoEncontrado.strStadium || "Sin dato");

    var descripcion = document.createElement("p");
    var descLarga = equipoEncontrado.strDescriptionES || equipoEncontrado.strDescriptionEN || "";
    if (descLarga.length > 300) {
        descLarga = descLarga.substring(0, 300) + "...";
    }
    descripcion.textContent = "Descripcion: " + descLarga;

    panel.appendChild(titulo);
    panel.appendChild(textoPais);
    panel.appendChild(textoAnio);
    panel.appendChild(textoEstadio);
    panel.appendChild(descripcion);
}

function alternarFavorito(idEquipo) {
    var favoritos = obtenerFavoritos();
    var indice = favoritos.indexOf(idEquipo);
    if (indice === -1) {
        favoritos.push(idEquipo);
    } else {
        favoritos.splice(indice, 1);
    }
    guardarFavoritos(favoritos);
}

function cargarEquiposFavoritos() {
    var lista = document.getElementById("listaFavoritos");
    if (!lista) {
        return;
    }

    var favoritos = obtenerFavoritos();
    lista.innerHTML = "";

    if (favoritos.length === 0) {
        var liVacio = document.createElement("li");
        liVacio.textContent = "Sin equipos favoritos.";
        lista.appendChild(liVacio);
        return;
    }

    if (!equiposCache) {
        var urlEquipos = URL_BASE_API + "search_all_teams.php?s=Soccer&c=Spain";
        fetch(urlEquipos)
            .then(function (respuesta) {
                return respuesta.json();
            })
            .then(function (datos) {
                var equipos = datos.teams || [];
                equiposCache = equipos;
                mostrarFavoritosConEquipos(equipos, favoritos, lista);
            })
            .catch(function (error) {
                console.log("error favoritos api", error);
                var liError = document.createElement("li");
                liError.textContent = "Error al cargar nombres de equipos.";
                lista.appendChild(liError);
            });
    } else {
        mostrarFavoritosConEquipos(equiposCache, favoritos, lista);
    }
}

function mostrarFavoritosConEquipos(equipos, favoritos, lista) {
    for (var i = 0; i < favoritos.length; i++) {
        var idFav = favoritos[i];
        for (var j = 0; j < equipos.length; j++) {
            if (equipos[j].idTeam === idFav) {
                var li = document.createElement("li");
                li.textContent = equipos[j].strTeam + " (" + (equipos[j].strLeague || "") + ")";
                lista.appendChild(li);
                break;
            }
        }
    }
}
