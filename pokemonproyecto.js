// METO TODOS LOS ELEMENTOS DEL DOM POR SU ID TRADUCIDO
const areaOponente = document.getElementById("area-oponente")
const nombreOponente = document.getElementById("nombre-oponente")
const barraVidaOponente = document.getElementById("barra-vida-oponente")
const imagenOponente = document.getElementById("imagen-oponente")
const areaJugador = document.getElementById("area-jugador")
const nombreJugador = document.getElementById("nombre-jugador")
const barraVidaJugador = document.getElementById("barra-vida-jugador")
const imagenJugador = document.getElementById("imagen-jugador")
const listaPokemons = document.getElementById("lista-pokemons")
const cerrarListaBtn = document.getElementById("cerrar-lista-btn")
const panelControles = document.getElementById("panel-controles")
const cajaMensaje = document.getElementById("caja-mensaje") // Nota: Usas cajaMensaje/cajaMensajes
const botonLuchar = document.getElementById("boton-luchar")
const botonMochila = document.getElementById("boton-mochila")
const botonCambiarPokemon = document.getElementById("boton-cambiar-pokemon")
const botonHuir = document.getElementById("boton-huir")

// METEMOS VALORES INICIALES EN LA VIDA Y FUERZA
let pvActualJugador = 100
let pvActualOponente = 100
let pvMaximoJugador = 100
let pvMaximoOponente = 100
const fuerzaAtaqueBase = 30
let datosPokemon = []
let accionEnCurso = false
let turnoJugador = true

// TODOS LOS POKEMONS
const equipoJugador = ["Squirtle", "Charmander", "Bulbasaur"]
const equipoOponente = ["Rattata", "Pidgey", "Caterpie"]
let indiceJugadorActual = 0
let indiceOponenteActual = 0

// AQUI GUARDAMOS LA VIDA DE CADA UNO PARA QUE AL CAMBIAR SE GUARDEN
let pvGuardadosJugador = {}

// AQUI LAS URL Y API
const URL_SUPABASE = 'https://okgpvtfgpkkgyqddmppz.supabase.co/rest/v1/Pokemons'
const API_KEY_SUPABASE = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rZ3B2dGZncGtrZ3lxZGRtcHB6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUxMzg5MDYsImV4cCI6MjA4MDcxNDkwNn0.mmBBZ0uWjaiAwtvE45naMZ3lwnLLp7HCpV-8Qc0mimo'

// LA PETICION
const opcionesPeticion = {
    method: 'GET',
    headers: {
        apikey: API_KEY_SUPABASE,
        'Content-Type': 'application/json',
        'User-Agent': 'insomnia/11.6.2'
    },
}

// EL FETCH
fetch(URL_SUPABASE, opcionesPeticion)
.then(respuesta => {
    if (respuesta.ok) {
        return respuesta.json()
    }
    cajaMensaje.textContent = 'Error al cargar datos.'
    return []
})
.then(datos => {
    datosPokemon = datos
    if (datosPokemon.length > 0) {
        equipoJugador.forEach(nombre => {
            const stats = obtenerEstadisticasPokemon(nombre)
            if (stats) {
                pvGuardadosJugador[nombre] = stats.vida
            }
        })
        inicializarCombate()
    } else {
        cajaMensaje.textContent = 'Error: No se encontraron estadísticas de Pokémon.'
    }
})
.catch(error => {
    cajaMensaje.textContent = `Error en la petición: ${error.message}`
})

// FUNCION PARA SACAR EL NOMBRE
function obtenerEstadisticasPokemon(nombre) {
    return datosPokemon.find(p => p.nombre.toLowerCase() === nombre.toLowerCase())
}

// FUNCION PARA ACTUALIZAR LA VIDA DE LOS POKEMONS EN CADA ATAQUE
function actualizarBarraPV(elementoBarra, pvActual, pvMaximo) {
    const porcentaje = (pvActual / pvMaximo) * 100
    elementoBarra.style.width = `${Math.max(0, porcentaje)}%`

    if (porcentaje <= 20) {
        elementoBarra.classList.add('low-hp')
    } else {
        elementoBarra.classList.remove('low-hp')
    }
}

// LA FUNCION PARA CAMBIAR EL POKEMON DONDE CAMBIAMOS EL SPRITE TAMBIEN Y SU NOMBRE EN COMBATE
function cambiarPokemonActivo(esJugador, nuevoNombre) {
    const estadisticas = obtenerEstadisticasPokemon(nuevoNombre)
    
    if (esJugador) {
        if (nombreJugador.textContent && pvGuardadosJugador[nombreJugador.textContent]) {
            pvGuardadosJugador[nombreJugador.textContent] = pvActualJugador
        }

        nombreJugador.textContent = nuevoNombre.toUpperCase()
        imagenJugador.setAttribute('src', `images/mispokemons/${nuevoNombre.toLowerCase()}.gif`)
        pvMaximoJugador = estadisticas.vida
        
        const nombreEnGuardado = nuevoNombre.toUpperCase()
        pvActualJugador = pvGuardadosJugador[nombreEnGuardado] !== undefined ? pvGuardadosJugador[nombreEnGuardado] : estadisticas.vida
        
        actualizarBarraPV(barraVidaJugador, pvActualJugador, pvMaximoJugador)
        cajaMensaje.textContent = `¡Adelante, ${nuevoNombre.toUpperCase()}!`
    } else {
        nombreOponente.textContent = nuevoNombre.toUpperCase()
        imagenOponente.setAttribute('src', `images/enemigos/${nuevoNombre.toLowerCase()}.gif`)
        pvMaximoOponente = estadisticas.vida
        pvActualOponente = estadisticas.vida
        actualizarBarraPV(barraVidaOponente, pvActualOponente, pvMaximoOponente)
        cajaMensaje.textContent = `¡El rival envia a ${nuevoNombre.toUpperCase()}!`
    }
}

// FUNCION PARA EMPEZAR COMBATE
function inicializarCombate() {
    const nombreInicialJugador = equipoJugador[indiceJugadorActual]
    const nombreInicialOponente = equipoOponente[indiceOponenteActual]
    
    cambiarPokemonActivo(true, nombreInicialJugador)
    cambiarPokemonActivo(false, nombreInicialOponente)
    
    cajaMensaje.textContent = `¡Un ${nombreInicialOponente.toUpperCase()} salvaje aparecio! ¿Que hara ${nombreInicialJugador.toUpperCase()}?`
}

// LA FUNCION QUE CALCULA EL DAÑO SEGUN LA ARITMETICA DE POKEMON
function calcularDaño(estadisticasAtacante, estadisticasDefensor) {
    const fuerzaAtacante = estadisticasAtacante.fuerza
    const defensaDefensor = estadisticasDefensor.defensa
    
    const factorAleatorio = (Math.random() * (1.00 - 0.85) + 0.85)

    let daño = (fuerzaAtaqueBase + fuerzaAtacante - defensaDefensor) * factorAleatorio
    
    return Math.max(1, Math.floor(daño))
}

// ESTA FUNCION HACE POSIBLE MANEJAR CUANDO TU LE ATACAS AL POKEMON SALVAJE
function manejarTurnoJugador() {
    if (accionEnCurso || !turnoJugador) {
        return
    }
    
    if (pvActualJugador <= 0 || pvActualOponente <= 0) {
        return
    }

    accionEnCurso = true

    const nombrePokemonJugador = nombreJugador.textContent
    const estadisticasJugador = obtenerEstadisticasPokemon(nombrePokemonJugador)
    const estadisticasOponente = obtenerEstadisticasPokemon(nombreOponente.textContent)

    const dañoCausado = calcularDaño(estadisticasJugador, estadisticasOponente)
    
    pvActualOponente -= dañoCausado
    pvActualOponente = Math.max(0, pvActualOponente)

    pvGuardadosJugador[nombrePokemonJugador] = pvActualJugador

    actualizarBarraPV(barraVidaOponente, pvActualOponente, pvMaximoOponente)
    cajaMensaje.textContent = `${nombrePokemonJugador} ataca. ¡Causa ${dañoCausado} de daño!`
    
    turnoJugador = false

    if (pvActualOponente <= 0) {
        setTimeout(() => {
            manejarDerrotaOponente()
        }, 1500)
    } else {
        setTimeout(manejarTurnoOponente, 2500)
    }
}

// ESTA FUNCION ES LA QUE MANEJA A EL RIVAL
function manejarTurnoOponente() {
    if (pvActualJugador <= 0 || pvActualOponente <= 0) {
        return
    }
    
    if (pvActualOponente > 0 && !turnoJugador) {
        
        const nombrePokemonJugador = nombreJugador.textContent
        const estadisticasJugador = obtenerEstadisticasPokemon(nombrePokemonJugador)
        const estadisticasOponente = obtenerEstadisticasPokemon(nombreOponente.textContent)

        const dañoRecibido = calcularDaño(estadisticasOponente, estadisticasJugador)
        
        pvActualJugador -= dañoRecibido
        pvActualJugador = Math.max(0, pvActualJugador)
        
        pvGuardadosJugador[nombrePokemonJugador] = pvActualJugador

        actualizarBarraPV(barraVidaJugador, pvActualJugador, pvMaximoJugador)
        cajaMensaje.textContent = `${nombreOponente.textContent} te ataca. Recibes ${dañoRecibido} de daño.`
        
        turnoJugador = true

        if (pvActualJugador <= 0) {
            setTimeout(() => {
                manejarDerrotaJugador()
            }, 1500)
        } else {
            setTimeout(() => {
                cajaMensaje.textContent = `¿Qué hara ${nombrePokemonJugador}?`
                accionEnCurso = false
            }, 2500)
        }
    } else {
        turnoJugador = true
        accionEnCurso = false
        cajaMensaje.textContent = `¿Qué hara ${nombreJugador.textContent}?`
    }
}

// FUNCION QUE CIERRA EL PROGRAMA AL DARLE A HUIR
function cerrarPrograma() {
    alert("El combate ha terminado.")
    if (window.opener) {
         window.close()
    }
}

// FUNCION QUE INDICA CUANDO LOS POKEMONS NUESTROS SON DERROTADOS
function manejarDerrotaJugador() {
    indiceJugadorActual++
    if (indiceJugadorActual < equipoJugador.length) {
        cajaMensaje.textContent = `${nombreJugador.textContent} se debilito. ¡Elige a tu siguiente Pokemon!`
    
        listaPokemons.classList.remove('hidden')
        turnoJugador = true
        accionEnCurso = false
    } else {
        cajaMensaje.textContent = `¡Todos tus Pokemon se han debilitado! ¡Has perdido el combate!`
        accionEnCurso = false
        botonLuchar.removeEventListener('click', manejarTurnoJugador)
        setTimeout(cerrarPrograma, 3000)
    }
}

// FUNCION PARA CUANDO NOSOTROS GANAMOS
function manejarDerrotaOponente() {
    cajaMensaje.textContent = `¡${nombreOponente.textContent} ha sido derrotado!`
    indiceOponenteActual++
    
    if (indiceOponenteActual < equipoOponente.length) {
        setTimeout(() => {
            const siguientePokemon = equipoOponente[indiceOponenteActual]
            cambiarPokemonActivo(false, siguientePokemon)
            turnoJugador = true
            accionEnCurso = false
            cajaMensaje.textContent = `¡El rival envia a ${siguientePokemon.toUpperCase()}! ¿Que haras?`
        }, 2500)
    } else {
        cajaMensaje.textContent = `¡Felicidades! ¡Has ganado el combate!`
        accionEnCurso = false
        botonLuchar.removeEventListener('click', manejarTurnoJugador)
        setTimeout(cerrarPrograma, 3000)
    }
}

// AHORA AÑADIMOS LAS FUNCIONES RESPECTIVAS A CADA BOTON DE LA INTERFAZ
if (botonLuchar) {
    botonLuchar.addEventListener('click', manejarTurnoJugador)
}

if (botonHuir) {
    botonHuir.addEventListener('click', () => {
        cajaMensaje.textContent = `¡Lograste huir del combate!`
        setTimeout(cerrarPrograma, 1500)
    })
}

if (botonCambiarPokemon) {
    botonCambiarPokemon.addEventListener('click', () => {
        if (accionEnCurso) {
            return
        }
        listaPokemons.classList.remove('hidden')
    })
}

// Corrección: Usamos cerrarListaBtn
if (cerrarListaBtn) {
    cerrarListaBtn.addEventListener('click', () => {
        listaPokemons.classList.add('hidden')
    })
}

// AHORA AGREGAMOS UN MANEJADOR DE LOS EVENTOS A CADA OPCION DE LA INTERFAZ
document.querySelectorAll('.pokemon-option').forEach(option => {
    option.addEventListener('click', () => { 

        // VERIFICAMOS QUE ESTA EN EL CAMPO
        if (option.classList.contains('active')) {
            listaPokemons.classList.add('hidden')
            return
        }

        // OBTENEMOS EL NOMBRE
        const nombreNuevoPokemon = option.dataset.pokemonName
        // Y MIRAMOS SUS STATS
        const nuevasEstadisticas = obtenerEstadisticasPokemon(nombreNuevoPokemon)

        if (nuevasEstadisticas) {
            // GUARDA LA VIDA DEL POKEMON ACTUAL ANTES DE CAMBIAR
            pvGuardadosJugador[nombreJugador.textContent] = pvActualJugador

            // BUSCAR INDICE
            indiceJugadorActual = equipoJugador.findIndex(nombre => nombre.toLowerCase() === nombreNuevoPokemon.toLowerCase())

            // QUITAMOS LA MARCA ACTIVE DEL POKEMON ANTERIOR
            document.querySelector('.pokemon-option.active').classList.remove('active')
            // SE LA METEMOS AL NUEVO
            option.classList.add('active')

            // LLAMAMOS FUNCION PRINCIPAL
            cambiarPokemonActivo(true, nombreNuevoPokemon)

            // OCULTAMOS EL MENU DE POKEMONS NUESTROS
            listaPokemons.classList.add('hidden')
            
            cajaMensaje.textContent = `¡${nombreNuevoPokemon.toUpperCase()} entra al combate!`
            
            // TERMINAMOS TURNO AL CAMBIAR DE POKEMON
            turnoJugador = false
            // BLOQUEAMOS ACCIONES
            accionEnCurso = true

            setTimeout(manejarTurnoOponente, 2500)
        }
    })
})