
// ============================================
// TITAN ARCHIVES - ARCHIVO DE LOS NUEVE TITANES
// Datos cargados desde Supabase
// ============================================

document.addEventListener("DOMContentLoaded", () => {

    const contenedor = document.getElementById("contenidoSeccion");

    if (!contenedor) return;

    let titanes = [];

    // Evitar que los datos de la tabla rompan el HTML
    function escaparHTML(valor) {
        return String(valor ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Buscar una columna por su nombre, sin importar
    // mayúsculas, tildes o pequeñas variaciones.
    function obtenerCampo(registro, nombre) {
        const claveBuscada = nombre
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

        const clave = Object.keys(registro).find(k =>
            k.toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "") === claveBuscada
        );

        return clave ? registro[clave] : "";
    }

    // Buscar la columna de habilidades si existe
    function obtenerHabilidades(registro) {
        const clave = Object.keys(registro).find(k =>
            k.toLowerCase().includes("habilidad")
        );

        return clave ? registro[clave] : "";
    }

    // ========================================
    // CONSULTAR TITANES EN SUPABASE
    // ========================================

    async function cargarTitanes() {

        contenedor.innerHTML = `
            <div class="archivo-titanes text-center">
                <h2>CONSULTANDO ARCHIVOS...</h2>
                <p>Conectando con la base de datos.</p>
            </div>
        `;

        try {

            const { data, error } = await supabaseClient
                .from("titanes")
                .select("*")
                .order("id", { ascending: true });

            if (error) throw error;

            if (!data || data.length === 0) {
                contenedor.innerHTML = `
                    <div class="archivo-titanes text-center">
                        <h2>ARCHIVO VACÍO</h2>
                        <p>No se encontraron titanes en Supabase.</p>
                    </div>
                `;
                return;
            }

            titanes = data;

            mostrarTitanes();

        } catch (error) {

            console.error("Error al consultar los titanes:", error);

            contenedor.innerHTML = `
                <div class="archivo-titanes text-center">
                    <h2>ERROR AL ABRIR EL ARCHIVO</h2>
                    <p>No fue posible recuperar los registros de Supabase.</p>
                    <p>${escaparHTML(error.message)}</p>
                    <button class="btn-archivo-titanes" id="reintentarTitanes">
                        VOLVER A INTENTAR
                    </button>
                </div>
            `;
        }
    }

    // ========================================
    // MOSTRAR LAS TARJETAS
    // ========================================

    function mostrarTitanes() {

        contenedor.innerHTML = `
            <div class="archivo-titanes">

                <div class="encabezado-titanes">

                    <span class="etiqueta-titanes">
                        BASE DE DATOS CLASIFICADA
                    </span>

                    <h2>LOS NUEVE TITANES</h2>

                    <p>
                        Consulta los registros, características
                        e historia de cada uno de los titanes.
                    </p>

                    <div class="linea-titanes"></div>

                    <p>${titanes.length} REGISTROS ENCONTRADOS</p>

                </div>

                <div class="row g-4">

                    ${titanes.map(titan => {

                        const id = obtenerCampo(titan, "id");
                        const nombre = obtenerCampo(titan, "Nombre");
                        const imagen = obtenerCampo(titan, "Imagen");
                        const descripcion = obtenerCampo(titan, "Descripción");

                        return `
                            <div class="col-12 col-sm-6 col-lg-4">

                                <article class="tarjeta-titan">

                                    <div class="imagen-titan">

                                        <img
                                            src="${escaparHTML(imagen)}"
                                            alt="${escaparHTML(nombre)}"
                                            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                                        >

                                        <div class="imagen-no-disponible">
                                            <i class="bi bi-image"></i>
                                            <span>IMAGEN NO DISPONIBLE</span>
                                        </div>

                                        <span class="numero-titan">
                                            ARCHIVO N.º ${escaparHTML(id)}
                                        </span>

                                    </div>

                                    <div class="informacion-titan">

                                        <span class="categoria-titan">
                                            REGISTRO TITÁNICO
                                        </span>

                                        <h3>${escaparHTML(nombre)}</h3>

                                        <p>
                                            ${escaparHTML(
                                                descripcion || "Información pendiente de completar."
                                            )}
                                        </p>

                                        <button
                                            class="btn-expediente-titan"
                                            data-titan="${escaparHTML(id)}"
                                        >
                                            CONSULTAR EXPEDIENTE
                                            <i class="bi bi-arrow-right"></i>
                                        </button>

                                    </div>

                                </article>

                            </div>
                        `;
                    }).join("")}

                </div>

            </div>

            <div id="modalTitan"></div>
        `;
    }

    // ========================================
    // ABRIR EL EXPEDIENTE POR SU ID REAL
    // ========================================

    function abrirExpediente(id) {

        const titan = titanes.find(registro =>
            String(obtenerCampo(registro, "id")) === String(id)
        );

        if (!titan) return;

        const nombre = obtenerCampo(titan, "Nombre");
        const imagen = obtenerCampo(titan, "Imagen");
        const descripcion = obtenerCampo(titan, "Descripción");
        const caracteristicas = obtenerCampo(titan, "Características");
        const habilidades = obtenerHabilidades(titan);
        const historia = obtenerCampo(titan, "Historia");

        const modal = document.getElementById("modalTitan");

        modal.innerHTML = `
            <div class="fondo-modal-titan">

                <div class="contenido-modal-titan">

                    <button
                        class="cerrar-modal-titan"
                        id="cerrarModalTitan"
                        aria-label="Cerrar expediente"
                    >
                        <i class="bi bi-x-lg"></i>
                    </button>

                    <div class="modal-imagen-titan">

                        <img
                            src="${escaparHTML(imagen)}"
                            alt="${escaparHTML(nombre)}"
                        >

                    </div>

                    <div class="modal-informacion-titan">

                        <span class="etiqueta-titanes">
                            EXPEDIENTE N.º ${escaparHTML(id)}
                        </span>

                        <h2>${escaparHTML(nombre)}</h2>

                        <div class="linea-titanes"></div>

                        <h3>DESCRIPCIÓN</h3>
                        <p>${escaparHTML(descripcion || "Sin descripción registrada.")}</p>

                        <h3>CARACTERÍSTICAS</h3>
                        <p>${escaparHTML(caracteristicas || "Sin características registradas.")}</p>

                        ${habilidades ? `
                            <h3>HABILIDADES</h3>
                            <p>${escaparHTML(habilidades)}</p>
                        ` : ""}

                        <h3>HISTORIA</h3>
                        <p>${escaparHTML(historia || "Historia pendiente de completar.")}</p>

                        <span class="estado-expediente">
                            <i class="bi bi-shield-check"></i>
                            EXPEDIENTE CONSULTADO
                        </span>

                    </div>

                </div>

            </div>
        `;
    }

    // ========================================
    // DETECTAR LOS CLICS
    // ========================================

    contenedor.addEventListener("click", evento => {

        // Abrir el archivo
        if (evento.target.closest("#abrirArchivoTitanes")) {
            cargarTitanes();
            return;
        }

        // Reintentar consulta
        if (evento.target.closest("#reintentarTitanes")) {
            cargarTitanes();
            return;
        }

        // Abrir expediente usando el ID de Supabase
        const botonExpediente = evento.target.closest("[data-titan]");

        if (botonExpediente) {
            abrirExpediente(botonExpediente.dataset.titan);
            return;
        }

        // Cerrar expediente
        if (evento.target.closest("#cerrarModalTitan")) {
            document.getElementById("modalTitan").innerHTML = "";
            return;
        }

        // Cerrar al pulsar fuera del expediente
        if (evento.target.classList.contains("fondo-modal-titan")) {
            document.getElementById("modalTitan").innerHTML = "";
        }

    });

});
