// Calcular el intervalo de fechas
function getTimeRange() {
    const now = new Date();

    const predictionDate = new Date(Date.UTC(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    ));

    // Si son las 23:00 o más tarde, predecimos mañana
    if (now.getHours() >= 23) {
        predictionDate.setUTCDate(predictionDate.getUTCDate() + 1);
    }

    const end = new Date(predictionDate);
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - 3);

    return { start, end, predictionDate };
}

// Obtener datos de KUNNA
async function fetchKunna(timeRange) {
    const response = await fetch(process.env.KUNNA_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-token-open-api": process.env.TOKEN
        },
        body: JSON.stringify({
            time_range: {
                start: timeRange.start.toISOString(),
                end: timeRange.end.toISOString()
            },
            aggregation: {
                operations: "sum",
                interval_minutes: 1440,
                group_by: "device_id"
            },
            filters: [
                {
                    field: "device_id",
                    values: [process.env.KUNNA_ALIAS]
                },
                {
                    field: "magnitude",
                    values: ["electricityfacility"]
                }
            ],
            export_format: "json"
        })
    });

    if (!response.ok) {
        throw new Error(`KUNNA_BAD_STATUS:${response.status}`);
    }

    return await response.json();
}

// Procesar y ordenar las medidas
function processMeasurements(data) {
    const records = data?.data?.records;

    if (!Array.isArray(records)) {
        throw new Error("KUNNA_INVALID_RESULT");
    }

    const measurements = records.map(record => ({
        timestamp: new Date(record.timestamp),
        consumption: record.value
    }));

    measurements.sort((a, b) => b.timestamp - a.timestamp);

    if (measurements.length !== 3 ||
        !measurements.every(m =>
            Number.isFinite(m.consumption) &&
            Number.isFinite(m.timestamp.getTime())
        )) {
        throw new Error("Expected three valid measurements");
    }

    return measurements;
}

// Construir las siete características
function buildFeatures(measurements, predictionDate) {
    return [
        measurements[0].consumption,
        measurements[1].consumption,
        measurements[2].consumption,
        predictionDate.getUTCHours(),
        (predictionDate.getUTCDay() + 6) % 7,
        predictionDate.getUTCMonth() + 1,
        predictionDate.getUTCDate()
    ];
}

async function acquireSample() {
    // TODO 1: Obtener los datos desde KUNNA.
    const timeRange = getTimeRange();
    const data = await fetchKunna(timeRange);

    // TODO 2: Procesar los datos recibidos.
    const measurements = processMeasurements(data);

    // TODO 3: Construir el vector de siete features.
    const features = buildFeatures(
        measurements,
        timeRange.predictionDate
    );

    // TODO 4: Devolver la muestra preparada.
    return {
        source: "KUNNA",
        deviceId: process.env.KUNNA_ALIAS,
        magnitude: "electricityfacility",
        metric: "kWh",
        timeStart: timeRange.start,
        timeEnd: timeRange.end,
        predictionDate: timeRange.predictionDate,
        measurements: measurements,
        features: features,
        featureCount: features.length
    };
}

async function getFeatures() {
    const sample = await acquireSample();
    return sample.features;
}

module.exports = {
    getFeatures,
    acquireSample
};