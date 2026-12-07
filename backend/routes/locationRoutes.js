
const express = require('express');
const Location = require('../models/Location');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

const levels = ['state', 'district', 'subdistrict', 'village'];

const locationFields = [
    '_id name nameTe lgdCode parentLgdCode stateLgdCode districtLgdCode',
    'subdistrictLgdCode level state district subdistrict source lastSyncedAt',
    'isActive'
].join(' ');

const levelOrder = {
    state: 0,
    district: 1,
    subdistrict: 2,
    village: 3
};

const parentLevel = {
    district: 'state',
    subdistrict: 'district',
    village: 'subdistrict'
};

const cleanString = (value) =>
    typeof value === 'string' ? value.trim() : '';

const locationParentFilter = (codeField, code, nameField, name) => {
    if (code && name) {
        return {
            $or: [
                { [codeField]: code },
                {
                    [codeField]: { $in: [null, ''] },
                    [nameField]: name
                }
            ]
        };
    }

    return code
        ? { [codeField]: code }
        : { [nameField]: name };
};

const locationCodeKey = (level, code) =>
    JSON.stringify([level, code]);

const hierarchyKey = (location) => JSON.stringify([
    location.level,
    location.name,
    location.state,
    location.district,
    location.subdistrict
]);

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const positiveInteger = (value, fallback) => {
    if (value === undefined) return fallback;
    if (!/^\d+$/.test(String(value))) return null;

    const parsed = Number(value);

    return Number.isSafeInteger(parsed) && parsed > 0
        ? parsed
        : null;
};

// GET locations
router.get('/', async (req, res) => {
    try {
        const level = cleanString(req.query.level) || 'state';
        const state = cleanString(req.query.state);
        const district = cleanString(req.query.district);
        const subdistrict = cleanString(req.query.subdistrict);

        const stateCode = cleanString(req.query.stateCode);
        const districtCode = cleanString(req.query.districtCode);
        const subdistrictCode = cleanString(req.query.subdistrictCode);

        const search = cleanString(req.query.q).slice(0, 100);

        if (!levels.includes(level)) {
            return res.status(400).json({
                message: 'Invalid location level'
            });
        }

        if (level === 'district' && !state && !stateCode) {
            return res.status(400).json({
                message: 'State or state LGD code is required'
            });
        }

        if (
            level === 'subdistrict' &&
            (!(state || stateCode) || !(district || districtCode))
        ) {
            return res.status(400).json({
                message: 'State and district names or LGD codes are required'
            });
        }

        if (
            level === 'village' &&
            (!(state || stateCode) ||
                !(district || districtCode) ||
                !(subdistrict || subdistrictCode))
        ) {
            return res.status(400).json({
                message: 'State, district, and subdistrict names or LGD codes are required'
            });
        }

        const filter = {
            level,
            isActive: { $ne: false }
        };

        const hierarchyFilters = [];

        if (level !== 'state') {
            hierarchyFilters.push(locationParentFilter(
                'stateLgdCode',
                stateCode,
                'state',
                state
            ));
        }

        if (level === 'subdistrict' || level === 'village') {
            hierarchyFilters.push(locationParentFilter(
                'districtLgdCode',
                districtCode,
                'district',
                district
            ));
        }

        if (level === 'village') {
            hierarchyFilters.push(locationParentFilter(
                'subdistrictLgdCode',
                subdistrictCode,
                'subdistrict',
                subdistrict
            ));

            if (search) {
                const searchPattern = new RegExp(
                    escapeRegex(search),
                    'i'
                );

                hierarchyFilters.push({
                    $or: [
                        { name: searchPattern },
                        { nameTe: searchPattern }
                    ]
                });
            }
        }

        if (hierarchyFilters.length) filter.$and = hierarchyFilters;

        if (level === 'village') {
            const page = positiveInteger(req.query.page, 1);
            const limit = positiveInteger(req.query.limit, 250);

            if (!page || !limit) {
                return res.status(400).json({
                    message: 'Page and limit must be positive integers'
                });
            }

            const safeLimit = Math.min(limit, 1000);

            const [locations, total] = await Promise.all([
                Location.find(filter)
                    .select(locationFields)
                    .sort({ name: 1, lgdCode: 1 })
                    .skip((page - 1) * safeLimit)
                    .limit(safeLimit)
                    .lean(),

                Location.countDocuments(filter)
            ]);

            return res.json({
                locations,
                page,
                limit: safeLimit,
                total,
                hasMore: page * safeLimit < total
            });
        }

        const locations = await Location.find(filter)
            .select(locationFields)
            .sort({ name: 1, lgdCode: 1 })
            .lean();

        return res.json({ locations });

    } catch (error) {
        console.error('Get locations error:', error.message);

        return res.status(500).json({
            message: 'Unable to retrieve locations'
        });
    }
});

// Admin: get locations
router.get(
    '/admin/all',
    authMiddleware,
    requireRole('admin'),
    async (req, res) => {
        try {
            const [states, children] = await Promise.all([
                Location.find({ level: 'state' })
                    .select(locationFields)
                    .sort({ name: 1 })
                    .lean(),

                Location.find({ level: { $ne: 'state' } })
                    .select(locationFields)
                    .sort({
                        state: 1,
                        district: 1,
                        subdistrict: 1,
                        name: 1
                    })
                    .limit(1000)
                    .lean()
            ]);

            return res.json({
                locations: [...states, ...children]
            });

        } catch (error) {
            console.error('Admin list locations error:', error.message);

            return res.status(500).json({
                message: 'Unable to retrieve locations'
            });
        }
    }
);

// Manual location creation
const upsertManualLocation = async (row, cache) => {
    const level = row.level;
    const name = cleanString(row.name);
    const state = cleanString(row.state);

    const districtValue = cleanString(row.district);

    const district = level === 'district'
        ? name
        : districtValue;

    const subdistrict = cleanString(row.subdistrict);

    if (!levels.includes(level) || !name || !state) {
        throw new Error(
            'Each location needs a valid level, name, and state'
        );
    }

    if (level !== 'state' && !district) {
        throw new Error(
            'District is required for subdistrict and village locations'
        );
    }

    if (level === 'village' && !subdistrict) {
        throw new Error(
            'Subdistrict is required for village locations'
        );
    }

    const filter = {
        level,
        name,
        state,
        district,
        subdistrict
    };

    const key = JSON.stringify(filter);

    if (cache.has(key)) {
        return cache.get(key);
    }

    if (
        level === 'state' &&
        !await Location.exists({
            level: 'state',
            name,
            state
        })
    ) {
        throw new Error(`Unknown state: ${state}`);
    }

    if (level !== 'state') {
        const parentFilter = level === 'district'
            ? {
                level: 'state',
                name: state,
                state
            }
            : level === 'subdistrict'
                ? {
                    level: 'district',
                    name: district,
                    state,
                    district
                }
                : {
                    level: 'subdistrict',
                    name: subdistrict,
                    state,
                    district,
                    subdistrict
                };

        if (!await Location.exists(parentFilter)) {
            throw new Error(
                `Parent location does not exist for ${name}`
            );
        }
    }

    const location = await Location.findOneAndUpdate(
        filter,
        {
            $setOnInsert: {
                ...filter,
                source: 'manual',
                isActive: true
            }
        },
        {
            new: true,
            upsert: true,
            runValidators: true
        }
    );

    cache.set(key, location);

    return location;
};

// LGD import
const importLgdLocations = async (rows) => {

    // Validate and normalize records
    const normalizedRows = rows.map((row) => {
        if (
            !row ||
            typeof row !== 'object' ||
            Array.isArray(row)
        ) {
            throw new Error(
                'Each LGD record must be an object'
            );
        }

        const level = cleanString(row.level);
        const name = cleanString(row.name);
        const lgdCode = cleanString(row.lgdCode);
        const parentLgdCode = cleanString(row.parentLgdCode);
        const nameTe = cleanString(row.nameTe);

        if (!levels.includes(level) || !name || !lgdCode) {
            throw new Error(
                'Each LGD record needs a level, English name, and LGD code'
            );
        }

        if (level !== 'state' && !parentLgdCode) {
            throw new Error(
                `Parent LGD code is required for ${level} records`
            );
        }

        if (level === 'state' && parentLgdCode) {
            throw new Error(
                'State records cannot have a parent LGD code'
            );
        }

        if (
            row.nameTe !== undefined &&
            typeof row.nameTe !== 'string'
        ) {
            throw new Error(
                'Telugu name must be a string when provided'
            );
        }

        if (
            row.isActive !== undefined &&
            typeof row.isActive !== 'boolean'
        ) {
            throw new Error(
                'isActive must be a boolean when provided'
            );
        }

        return {
            level,
            name,
            nameTe,
            lgdCode,
            parentLgdCode,
            isActive: row.isActive === undefined
                ? true
                : row.isActive
        };
    }).sort(
        (left, right) =>
            levelOrder[left.level] - levelOrder[right.level]
    );

    // Duplicate check: same code is allowed at different levels.
    // Same code at the same level is not allowed.
    const rowsByCode = new Map();

    for (const row of normalizedRows) {
        const key = locationCodeKey(row.level, row.lgdCode);

        if (rowsByCode.has(key)) {
            throw new Error(
                `Duplicate LGD code for ${row.level}: ${row.lgdCode}`
            );
        }

        rowsByCode.set(key, row);
    }

    // Find parent records using both parent level and parent code.
    const parentReferences = new Map();

    for (const row of normalizedRows) {
        const expectedParentLevel = parentLevel[row.level];

        if (!expectedParentLevel) continue;

        const key = locationCodeKey(
            expectedParentLevel,
            row.parentLgdCode
        );

        parentReferences.set(key, {
            level: expectedParentLevel,
            lgdCode: row.parentLgdCode
        });
    }

    const parentFilters = [...parentReferences.values()].map(
        (parent) => ({
            level: parent.level,
            lgdCode: parent.lgdCode
        })
    );

    const existingParents = parentFilters.length
        ? await Location.find({
            $or: parentFilters
        })
            .select(locationFields)
            .lean()
        : [];

    const resolvedByCode = new Map();

    for (const location of existingParents) {
        resolvedByCode.set(
            locationCodeKey(location.level, location.lgdCode),
            location
        );
    }

    const preparedRows = [];
    const syncedAt = new Date();

    // Resolve hierarchy in state -> district -> subdistrict -> village order.
    for (const row of normalizedRows) {
        const expectedParentLevel = parentLevel[row.level];

        const parent = expectedParentLevel
            ? resolvedByCode.get(
                locationCodeKey(
                    expectedParentLevel,
                    row.parentLgdCode
                )
            )
            : null;

        if (
            expectedParentLevel &&
            !parent
        ) {
            throw new Error(
                `Valid ${expectedParentLevel} parent not found for ${row.name} (LGD code: ${row.parentLgdCode})`
            );
        }

        const location = {
            level: row.level,
            name: row.name,
            nameTe: row.nameTe,
            lgdCode: row.lgdCode,
            parentLgdCode: row.parentLgdCode || undefined,
            source: 'LGD',
            lastSyncedAt: syncedAt,
            isActive: row.isActive
        };

        if (row.level === 'state') {
            location.state = row.name;
            location.district = '';
            location.subdistrict = '';
            location.stateLgdCode = row.lgdCode;
        } else {
            location.state = parent.state;

            location.district = row.level === 'district'
                ? row.name
                : parent.district;

            location.subdistrict = row.level === 'subdistrict'
                ? row.name
                : row.level === 'village'
                    ? parent.subdistrict
                    : '';

            location.stateLgdCode =
                parent.stateLgdCode ||
                (
                    parent.level === 'state'
                        ? parent.lgdCode
                        : undefined
                );

            if (row.level === 'district') {
                location.districtLgdCode = row.lgdCode;
            } else {
                location.districtLgdCode =
                    parent.districtLgdCode ||
                    (
                        parent.level === 'district'
                            ? parent.lgdCode
                            : undefined
                    );
            }

            if (row.level === 'subdistrict') {
                location.subdistrictLgdCode = row.lgdCode;
            } else if (row.level === 'village') {
                location.subdistrictLgdCode = parent.lgdCode;
            }
        }

        preparedRows.push(location);

        // Store with level + code to avoid collisions.
        resolvedByCode.set(
            locationCodeKey(row.level, row.lgdCode),
            location
        );
    }

    // Find existing records by level + LGD code or exact hierarchy.
    const codeFilters = preparedRows.map((location) => ({
        level: location.level,
        lgdCode: location.lgdCode
    }));

    const hierarchyFilters = preparedRows.map((location) => ({
        level: location.level,
        name: location.name,
        state: location.state,
        district: location.district,
        subdistrict: location.subdistrict
    }));

    const existingLocations = await Location.find({
        $or: [
            ...codeFilters,
            ...hierarchyFilters
        ]
    })
        .select(locationFields)
        .lean();

    const existingByCode = new Map();
    const existingByHierarchy = new Map();

    for (const location of existingLocations) {
        if (location.lgdCode) {
            existingByCode.set(
                locationCodeKey(
                    location.level,
                    location.lgdCode
                ),
                location
            );
        }

        existingByHierarchy.set(
            hierarchyKey(location),
            location
        );
    }

    // Build safe bulk updates.
    const operations = preparedRows.map((location) => {
        const codeKey = locationCodeKey(
            location.level,
            location.lgdCode
        );

        const existing =
            existingByCode.get(codeKey) ||
            existingByHierarchy.get(hierarchyKey(location));

        return {
            updateOne: {
                filter: existing
                    ? { _id: existing._id }
                    : {
                        level: location.level,
                        lgdCode: location.lgdCode
                    },

                update: {
                    $set: location
                },

                upsert: !existing
            }
        };
    });

    if (operations.length) {
        await Location.bulkWrite(
            operations,
            { ordered: true }
        );
    }

    return preparedRows.length;
};

// Create one manual location
router.post(
    '/',
    authMiddleware,
    requireRole('admin'),
    async (req, res) => {
        try {
            const location = await upsertManualLocation(
                req.body || {},
                new Map()
            );

            return res.status(201).json({ location });

        } catch (error) {
            if (error.code === 11000) {
                return res.status(409).json({
                    message: 'Location already exists'
                });
            }

            return res.status(400).json({
                message: error.message
            });
        }
    }
);

// Import locations
router.post(
    '/import',
    authMiddleware,
    requireRole('admin'),
    async (req, res) => {
        const { rows } = req.body || {};

        if (
            !Array.isArray(rows) ||
            rows.length === 0 ||
            rows.length > 5000
        ) {
            return res.status(400).json({
                message: 'Provide between 1 and 5000 location rows'
            });
        }

        try {
            const hasLgdFields = rows.some((row) =>
                row &&
                typeof row === 'object' &&
                (
                    'level' in row ||
                    'lgdCode' in row
                )
            );

            const importedRows = hasLgdFields
                ? await importLgdLocations(rows)
                : await importLegacyRows(rows);

            return res.json({ importedRows });

        } catch (error) {
            console.error(
                'Location import error:',
                error.message
            );

            if (error.code === 11000) {
                return res.status(409).json({
                    message: 'Duplicate location record'
                });
            }

            return res.status(400).json({
                message: error.message
            });
        }
    }
);

// Legacy import
const importLegacyRows = async (rows) => {
    const cache = new Map();
    let imported = 0;

    for (const row of rows) {
        if (
            !row ||
            typeof row !== 'object' ||
            Array.isArray(row)
        ) {
            throw new Error(
                'Each location row must be an object'
            );
        }

        const state = cleanString(row.state);

        await upsertManualLocation({
            level: 'state',
            name: state,
            state
        }, cache);

        if (row.district) {
            const district = cleanString(row.district);

            await upsertManualLocation({
                level: 'district',
                name: district,
                state,
                district
            }, cache);
        }

        if (row.subdistrict) {
            const district = cleanString(row.district);
            const subdistrict = cleanString(row.subdistrict);

            await upsertManualLocation({
                level: 'subdistrict',
                name: subdistrict,
                state,
                district,
                subdistrict
            }, cache);
        }

        if (row.village) {
            await upsertManualLocation({
                level: 'village',
                name: cleanString(row.village),
                state,
                district: cleanString(row.district),
                subdistrict: cleanString(row.subdistrict)
            }, cache);
        }

        imported += 1;
    }

    return imported;
};

module.exports = router;
