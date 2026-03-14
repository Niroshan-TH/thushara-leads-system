const BikeModel = require("../models/BikeModel");

async function listBikeModels(_req, res, next) {
  try {
    const bike_models = await BikeModel.listActive();
    return res.json({ bike_models });
  } catch (e) {
    return next(e);
  }
}

module.exports = { listBikeModels };

