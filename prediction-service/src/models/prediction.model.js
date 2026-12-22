const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema({
    dataId: String,
    features: [Number],
    prediction: Number,
    featureCount: Number,
    source: String,
    correlationId: String,
    latencyMs: Number,
    timestamp: Date
});

module.exports = mongoose.model("Prediction", predictionSchema);