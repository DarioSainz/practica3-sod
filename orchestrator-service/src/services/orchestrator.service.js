const { randomUUID } = require('crypto');

async function execute() {

    const correlationId = randomUUID();

    // Solicitar una muestra al servicio de adquisición
    const acquisitionResponse = await fetch(
        process.env.ACQUISITION_URL,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({})
        }
    );

    if (!acquisitionResponse.ok) {
        const error = new Error('Error en acquisition-service');
        error.status = 502;
        throw error;
    }

    const sample = await acquisitionResponse.json();

    // Enviar las features al servicio de predicción
    const predictionResponse = await fetch(
        process.env.PREDICTION_URL,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                features: sample.features,
                meta: {
                    dataId: sample.dataId,
                    source: 'orchestrator',
                    correlationId: correlationId
                }
            })
        }
    );

    if (!predictionResponse.ok) {
        const error = new Error('Error en prediction-service');
        error.status = 502;
        throw error;
    }

    const result = await predictionResponse.json();

    return {
        dataId: sample.dataId,
        predictionId: result.predictionId,
        prediction: result.prediction,
        timestamp: result.timestamp
    };
}

module.exports = {
    execute
};
