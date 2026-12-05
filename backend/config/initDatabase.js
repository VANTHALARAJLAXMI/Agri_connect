
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

// Import database models
const Farmer = require('../models/Farmer');
const Crop = require('../models/Crop');
const MarketPrice = require('../models/MarketPrice');
const Scheme = require('../models/Scheme');

const initializeDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB Connected Successfully');

        const models = [
            Farmer,
            Crop,
            MarketPrice,
            Scheme
        ];

        for (const Model of models) {
            await Model.createCollection();
            await Model.createIndexes();

            console.log(
                `${Model.collection.collectionName} collection created`
            );
        }

        console.log('All collections created successfully');

    } catch (error) {
        console.error('Initialization Error:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

initializeDatabase();
