const input = document.getElementById("money");
const errorDisplay = document.getElementById("mensajeError");
const selectChange = document.getElementById("money-selector");
const btnsearch = document.getElementById("search");
const resultado = document.getElementById("result")
const grafico1 = document.getElementById("miGrafico")

input.addEventListener("input", () => {
    let valor = parseFloat(input.value);

    // 1. Validamos si está vacío
    if (input.value === "") {
        errorDisplay.innerText = ""; 
        return;
    }

    // 2. Usamos tu lógica de if/else
    if (Number.isInteger(valor)) {
        // Si es entero, borramos cualquier error previo
        errorDisplay.innerText = "✅ ¡Perfecto!";
        errorDisplay.style.color = "green";
    } else {
        // Si tiene decimales, mostramos el error en el DOM
        errorDisplay.innerText = "❌ Error: Por favor, no uses decimales.";
        errorDisplay.style.color = "red";
    }
});


async function conversion() {
    const cantidad = input.value;
    const monedaDestino = selectChange.value;
    



    try {
        // Llamada a la API de mindicador.cl
        const response = await fetch(`https://mindicador.cl/api/${monedaDestino}`);
        
        if (!response.ok) {
            throw new Error("No se pudo conectar con el servidor.");
        }

        const data = await response.json();
        
        // Obtenemos el valor de la moneda (el primer objeto de la serie es el más reciente)
        const valorMoneda = data.serie[0].valor;
        const fechaActualizacion = new Date(data.serie[0].fecha).toLocaleDateString();

        // Cálculo de la conversión
        const resultadoFinal = (cantidad / valorMoneda).toFixed(2);

        // 4. Renderizado de resultados en el DOM
        resultado.innerHTML = `
            <div style="background-color:rgb(28, 26, 26); padding: 15px; border-radius: 8px; margin-top: 10px;">
                <p><strong>Resultado:</strong> ${resultadoFinal}</p>
                <p><small>Cotización usada: $${selectChange} (${fechaActualizacion})</small></p>
            </div>
        `;

renderizarGrafico(data);

    } catch (error) {
        // Manejo de errores
        resultado.innerText = "❌ Error: No se pudo obtener la información.";
        console.error("Detalle del error:", error);
    }
}

btnsearch.addEventListener("click", conversion);



let chartInstance = null;

function renderizarGrafico(data) {
    const ctx = document.getElementById("miGrafico").getContext("2d");
    
    // Tomamos los últimos 10 puntos y los invertimos para orden cronológico
    const ultimosDiezDias = data.serie.slice(0, 10).reverse();
    const etiquetas = ultimosDiezDias.map(dia => new Date(dia.fecha).toLocaleDateString());
    const valores = ultimosDiezDias.map(dia => dia.valor);

    if (chartInstance) {
        chartInstance.destroy();
    }


    chartInstance = new Chart(ctx, {
        type: "line",
        data: {
            labels: etiquetas,
            datasets: [{
                label: `Historial últimos 10 días (${data.codigo.toUpperCase()})`,
                data: valores,
                borderColor: "black",
                backgroundColor: "white",
                fill: false,
                tension: 0.3
            }]
        }
    });
}