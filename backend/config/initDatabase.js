
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

// Import database models
const Farmer = require('../models/Farmer');
const Crop = require('../models/Crop');
const MarketPrice = require('../models/MarketPrice');
const Scheme = require('../models/Scheme');
const Location = require('../models/Location');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Advisory = require('../models/Advisory');
const CropReport = require('../models/CropReport');
const indiaStates = require('./indiaStates');

const initializeDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB Connected Successfully');

        const models = [
            Farmer,
            Crop,
            MarketPrice,
            Scheme,
            Location,
            Product,
            Order,
            Advisory,
            CropReport
        ];

        for (const Model of models) {
            await Model.createIndexes();

            console.log(
                `${Model.collection.collectionName} collection created`
            );
        }

        await Location.bulkWrite(
            indiaStates.map((state) => ({
                updateOne: {
                    filter: { level: 'state', state, name: state },
                    update: {
                        $setOnInsert: {
                            level: 'state',
                            name: state,
                            state,
                            district: '',
                            subdistrict: '',
                            source: 'legacy',
                            isActive: true
                        }
                    },
                    upsert: true
                }
            }))
        );

        console.log('India state and union territory options initialized');
        console.log('All collections created successfully');

    } catch (error) {
        console.error('Initialization Error:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

initializeDatabase();
