const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const jwt = require('jsonwebtoken');

const Farmer = require('../models/Farmer');
const Location = require('../models/Location');
const { AUTH_COOKIE_NAME } = require('../config/authCookie');
const app = require('../server');

async function withServer(run) {
    const server = app.listen(0);
    await once(server, 'listening');
    const { port } = server.address();

    try {
        await run(`http://127.0.0.1:${port}`);
    } finally {
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    }
}

const queryResult = (result) => ({
    select() { return this; },
    sort() { return this; },
    skip(value) { this.skipValue = value; return this; },
    limit(value) { this.limitValue = value; return this; },
    lean: async () => result
});

const locationRecord = {
    _id: 'location-1',
    level: 'district',
    name: 'District name',
    nameTe: 'తెలుగు పేరు',
    lgdCode: 'test-district-code',
    stateLgdCode: 'test-state-code',
    state: 'State name',
    district: 'District name',
    subdistrict: '',
    source: 'LGD',
    isActive: true
};

test('location reads filter by LGD parent code and return bilingual metadata', async (t) => {
    let receivedFilter;
    t.mock.method(Location, 'find', (filter) => {
        receivedFilter = filter;
        return queryResult([locationRecord]);
    });

    await withServer(async (baseUrl) => {
        const response = await fetch(
            `${baseUrl}/api/locations?level=district&stateCode=test-state-code`
        );
        assert.equal(response.status, 200);
        const data = await response.json();
        assert.deepEqual(receivedFilter, {
            level: 'district',
            isActive: { $ne: false },
            $and: [
                { stateLgdCode: 'test-state-code' }
            ]
        });
        assert.equal(data.locations[0].nameTe, 'తెలుగు పేరు');
        assert.equal(data.locations[0].lgdCode, 'test-district-code');
        assert.equal(data.locations[0].source, 'LGD');
    });
});

test('village reads apply parent codes and return bounded pagination', async (t) => {
    let receivedFilter;
    let findQuery;
    t.mock.method(Location, 'find', (filter) => {
        receivedFilter = filter;
        findQuery = queryResult([{ ...locationRecord, level: 'village' }]);
        return findQuery;
    });
    t.mock.method(Location, 'countDocuments', async () => 5);

    await withServer(async (baseUrl) => {
        const response = await fetch(
            `${baseUrl}/api/locations?level=village&stateCode=test-state-code&districtCode=test-district-code&subdistrictCode=test-subdistrict-code&q=Village&page=2&limit=2`
        );
        assert.equal(response.status, 200);
        const data = await response.json();
        assert.deepEqual(receivedFilter.$and.slice(0, 3), [
            { stateLgdCode: 'test-state-code' },
            { districtLgdCode: 'test-district-code' },
            { subdistrictLgdCode: 'test-subdistrict-code' }
        ]);
        assert.equal(receivedFilter.$and[3].$or[0].name.source, 'Village');
        assert.equal(findQuery.skipValue, 2);
        assert.equal(findQuery.limitValue, 2);
        assert.equal(data.page, 2);
        assert.equal(data.total, 5);
        assert.equal(data.hasMore, true);
    });
});

test('village reads fall back to exact names only when LGD parent codes are missing', async (t) => {
    let receivedFilter;
    const manualVillage = {
        ...locationRecord,
        level: 'village',
        name: 'Manual Village',
        lgdCode: undefined,
        stateLgdCode: undefined,
        districtLgdCode: undefined,
        subdistrictLgdCode: undefined,
        state: 'State name',
        district: 'District name',
        subdistrict: 'Mandal name',
        source: 'manual'
    };
    t.mock.method(Location, 'find', (filter) => {
        receivedFilter = filter;
        return queryResult([manualVillage]);
    });
    t.mock.method(Location, 'countDocuments', async () => 1);

    await withServer(async (baseUrl) => {
        const query = new URLSearchParams({
            level: 'village',
            state: 'State name',
            stateCode: 'test-state-code',
            district: 'District name',
            districtCode: 'test-district-code',
            subdistrict: 'Mandal name',
            subdistrictCode: 'test-subdistrict-code'
        });
        const response = await fetch(`${baseUrl}/api/locations?${query}`);
        assert.equal(response.status, 200);
        const data = await response.json();
        assert.equal(data.locations[0].source, 'manual');
        assert.equal(data.total, 1);
        assert.deepEqual(receivedFilter.$and.slice(0, 3), [
            {
                $or: [
                    { stateLgdCode: 'test-state-code' },
                    {
                        stateLgdCode: { $in: [null, ''] },
                        state: 'State name'
                    }
                ]
            },
            {
                $or: [
                    { districtLgdCode: 'test-district-code' },
                    {
                        districtLgdCode: { $in: [null, ''] },
                        district: 'District name'
                    }
                ]
            },
            {
                $or: [
                    { subdistrictLgdCode: 'test-subdistrict-code' },
                    {
                        subdistrictLgdCode: { $in: [null, ''] },
                        subdistrict: 'Mandal name'
                    }
                ]
            }
        ]);
    });
});

test('village reads reject incomplete hierarchy filters instead of returning an empty list', async (t) => {
    let queried = false;
    t.mock.method(Location, 'find', () => {
        queried = true;
        return queryResult([]);
    });

    await withServer(async (baseUrl) => {
        const response = await fetch(
            `${baseUrl}/api/locations?level=village&state=State%20name&district=District%20name`
        );
        assert.equal(response.status, 400);
        assert.match((await response.json()).message, /subdistrict/i);
        assert.equal(queried, false);
    });
});

const adminCookie = () => {
    const token = jwt.sign(
        { id: 'test-location-admin' },
        process.env.JWT_SECRET
    );
    return `${AUTH_COOKIE_NAME}=${token}`;
};

const adminOrigin = () =>
    new URL(process.env.CLIENT_URL || 'http://localhost:3000').origin;

const importRequest = (baseUrl, rows) => fetch(
    `${baseUrl}/api/locations/import`,
    {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Cookie: adminCookie(),
            Origin: adminOrigin()
        },
        body: JSON.stringify({ rows })
    }
);

test('manual villages remain manual and can be found with code-less stored parents', async (t) => {
    let receivedFilter;
    let manualVillage;
    const admin = {
        _id: { toString: () => 'test-location-admin' },
        role: 'admin',
        accountStatus: 'active',
        name: 'Test Admin',
        email: 'admin@example.test'
    };
    t.mock.method(Farmer, 'findById', () => ({
        select: async () => admin
    }));
    t.mock.method(Location, 'exists', async (filter) =>
        filter.level === 'subdistrict' &&
        filter.name === 'Mandal name' &&
        filter.state === 'State name' &&
        filter.district === 'District name'
    );
    t.mock.method(Location, 'findOneAndUpdate', async (filter, update) => {
        manualVillage = {
            ...filter,
            ...update.$setOnInsert,
            _id: 'manual-village-id'
        };
        return manualVillage;
    });
    t.mock.method(Location, 'find', (filter) => {
        receivedFilter = filter;
        return queryResult([manualVillage]);
    });
    t.mock.method(Location, 'countDocuments', async () => 1);

    await withServer(async (baseUrl) => {
        const created = await fetch(`${baseUrl}/api/locations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Cookie: adminCookie(),
                Origin: adminOrigin()
            },
            body: JSON.stringify({
                level: 'village',
                name: 'Manual Village',
                state: 'State name',
                district: 'District name',
                subdistrict: 'Mandal name'
            })
        });
        assert.equal(created.status, 201);
        assert.equal((await created.json()).location.source, 'manual');

        const query = new URLSearchParams({
            level: 'village',
            state: 'State name',
            stateCode: 'test-state-code',
            district: 'District name',
            districtCode: 'test-district-code',
            subdistrict: 'Mandal name',
            subdistrictCode: 'test-subdistrict-code'
        });
        const response = await fetch(`${baseUrl}/api/locations?${query}`);
        assert.equal(response.status, 200);
        const data = await response.json();
        assert.equal(data.total, 1);
        assert.equal(data.locations[0].name, 'Manual Village');
        assert.equal(data.locations[0].source, 'manual');
        assert.equal(receivedFilter.$and[2].$or[1].subdistrict, 'Mandal name');
    });
});

test('LGD import sorts parents first and stores official codes and sync metadata', async (t) => {
    let operations = [];
    const admin = {
        _id: { toString: () => 'test-location-admin' },
        role: 'admin',
        accountStatus: 'active',
        name: 'Test Admin',
        email: 'admin@example.test'
    };
    t.mock.method(Farmer, 'findById', () => ({
        select: async () => admin
    }));
    t.mock.method(Location, 'find', () => queryResult([]));
    t.mock.method(Location, 'bulkWrite', async (batch) => {
        operations = batch;
    });

    await withServer(async (baseUrl) => {
        const response = await importRequest(baseUrl, [
            {
                level: 'district',
                lgdCode: 'test-district-code',
                parentLgdCode: 'test-state-code',
                name: 'District name',
                nameTe: 'తెలుగు జిల్లా'
            },
            {
                level: 'state',
                lgdCode: 'test-state-code',
                name: 'State name'
            }
        ]);
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), { importedRows: 2 });
        assert.equal(operations.length, 2);
        assert.equal(operations[0].updateOne.update.$set.level, 'state');
        assert.equal(operations[1].updateOne.update.$set.level, 'district');
        assert.equal(
            operations[1].updateOne.update.$set.stateLgdCode,
            'test-state-code'
        );
        assert.equal(
            operations[1].updateOne.update.$set.lgdCode,
            'test-district-code'
        );
        assert.equal(operations[1].updateOne.update.$set.source, 'LGD');
        assert.ok(
            operations[1].updateOne.update.$set.lastSyncedAt instanceof Date
        );
    });
});

test('LGD village import stores the selected subdistrict and ancestor codes', async (t) => {
    let operations = [];
    const admin = {
        _id: { toString: () => 'test-location-admin' },
        role: 'admin',
        accountStatus: 'active',
        name: 'Test Admin',
        email: 'admin@example.test'
    };
    t.mock.method(Farmer, 'findById', () => ({
        select: async () => admin
    }));
    t.mock.method(Location, 'find', () => queryResult([]));
    t.mock.method(Location, 'bulkWrite', async (batch) => {
        operations = batch;
    });

    await withServer(async (baseUrl) => {
        const response = await importRequest(baseUrl, [
            {
                level: 'village',
                lgdCode: 'test-village-code',
                parentLgdCode: 'test-subdistrict-code',
                name: 'Village name'
            },
            {
                level: 'subdistrict',
                lgdCode: 'test-subdistrict-code',
                parentLgdCode: 'test-district-code',
                name: 'Mandal name'
            },
            {
                level: 'district',
                lgdCode: 'test-district-code',
                parentLgdCode: 'test-state-code',
                name: 'District name'
            },
            {
                level: 'state',
                lgdCode: 'test-state-code',
                name: 'State name'
            }
        ]);
        assert.equal(response.status, 200);
        assert.equal(operations.length, 4);
        const village = operations[3].updateOne.update.$set;
        assert.equal(village.level, 'village');
        assert.equal(village.parentLgdCode, 'test-subdistrict-code');
        assert.equal(village.subdistrictLgdCode, 'test-subdistrict-code');
        assert.equal(village.districtLgdCode, 'test-district-code');
        assert.equal(village.stateLgdCode, 'test-state-code');
        assert.equal(village.source, 'LGD');
    });
});

test('LGD import enriches a matching legacy state instead of inserting another', async (t) => {
    let operations = [];
    const admin = {
        _id: { toString: () => 'test-location-admin' },
        role: 'admin',
        accountStatus: 'active',
        name: 'Test Admin',
        email: 'admin@example.test'
    };
    const legacyState = {
        _id: 'legacy-state-id',
        level: 'state',
        name: 'State name',
        state: 'State name',
        district: '',
        subdistrict: '',
        isActive: true
    };
    t.mock.method(Farmer, 'findById', () => ({
        select: async () => admin
    }));
    t.mock.method(Location, 'find', () => queryResult([legacyState]));
    t.mock.method(Location, 'bulkWrite', async (batch) => {
        operations = batch;
    });

    await withServer(async (baseUrl) => {
        const response = await importRequest(baseUrl, [{
            level: 'state',
            lgdCode: 'test-state-code',
            name: 'State name'
        }]);
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), { importedRows: 1 });
        assert.equal(operations.length, 1);
        assert.deepEqual(operations[0].updateOne.filter, { _id: 'legacy-state-id' });
        assert.equal(operations[0].updateOne.upsert, false);
        assert.equal(
            operations[0].updateOne.update.$set.lgdCode,
            'test-state-code'
        );
    });
});

test('LGD import rejects an unknown parent before writing any rows', async (t) => {
    let writes = false;
    const admin = {
        _id: { toString: () => 'test-location-admin' },
        role: 'admin',
        accountStatus: 'active',
        name: 'Test Admin',
        email: 'admin@example.test'
    };
    t.mock.method(Farmer, 'findById', () => ({
        select: async () => admin
    }));
    t.mock.method(Location, 'find', () => queryResult([]));
    t.mock.method(Location, 'bulkWrite', async () => {
        writes = true;
    });

    await withServer(async (baseUrl) => {
        const response = await importRequest(baseUrl, [{
            level: 'district',
            lgdCode: 'test-district-code',
            parentLgdCode: 'missing-state-code',
            name: 'District name'
        }]);
        assert.equal(response.status, 400);
        assert.match((await response.json()).message, /parent not found/i);
        assert.equal(writes, false);
    });
});
