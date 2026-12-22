const predictionService = require("../services/prediction.service");
const Prediction = require("../models/prediction.model");

// Consultar características
function getFeatures(req, res) {
    res.json({
        features: predictionService.getFeatures()
    });
}

// Procesar petición de predicción
async function predict(req, res) {
    const inicio = Date.now();

    if (!predictionService.isReady()) {
        return res.status(503).json({ error: "Model is not ready" });
    }

    try {
        const { features, meta = {} } = req.body || {};

        const prediccion = await predictionService.predict(features);

        const timestamp = new Date();
        const latencyMs = Date.now() - inicio;

        // Guardar la predicción en MongoDB
        const registro = await Prediction.create({
            dataId: meta.dataId,
            features: features,
            prediction: prediccion,
            featureCount: features.length,
            source: meta.source,
            correlationId: meta.correlationId,
            latencyMs: latencyMs,
            timestamp: timestamp
        });

        res.status(201).json({
            predictionId: registro._id.toString(),
            prediction: prediccion,
            timestamp: timestamp.toISOString(),
            latencyMs: latencyMs
        });

    } catch (error) {
        console.error(error);

        res.status(error.status || 500).json({
            error: error.status === 400
                ? error.message
                : "Error al ejecutar la predicción"
        });
    }
}

// Comprobar que el servicio está en marcha
function health(req, res) {
    res.json({
        status: "ok",
        service: "prediction-service"
    });
}

// Comprobar que el modelo está listo
function ready(req, res) {
    if (predictionService.isReady()) {
        return res.json({ ready: true, modelVersion: "v1.0" });
    }
    res.status(503).json({
        ready: false,
        modelVersion: "v1.0",
        message: "Model is not ready"
    });
}

module.exports = {
    getFeatures,
    predict,
    health,
    ready
};