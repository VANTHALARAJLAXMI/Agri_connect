const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { test } = require('node:test');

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

function getJson(baseUrl, route) {
    return new Promise((resolve, reject) => {
        const request = http.get(new URL(route, baseUrl), (response) => {
            let responseBody = '';
            response.setEncoding('utf8');
            response.on('data', (chunk) => { responseBody += chunk; });
            response.on('end', () => {
                resolve({
                    status: response.statusCode,
                    body: JSON.parse(responseBody)
                });
            });
        });
        request.on('error', reject);
    });
}

test('weather location search validates the typed place name', async () => {
    await withServer(async (baseUrl) => {
        const response = await getJson(baseUrl, '/api/weather/locations?name=%20');
        assert.equal(response.status, 400);
        assert.match(response.body.message, /location name/i);
    });
});

test('weather location search returns geocoded choices for the frontend', async (t) => {
    let providerURL;
    t.mock.method(global, 'fetch', async (url) => {
        providerURL = new URL(String(url));
        return {
            ok: true,
            json: async () => ({
                results: [
                    {
                        id: 123,
                        name: 'Test Town',
                        latitude: 12.34,
                        longitude: 56.78,
                        admin1: 'Test District',
                        admin2: 'Test County',
                        country: 'India'
                    },
                    {
                        name: 'Invalid place',
                        latitude: null,
                        longitude: null
                    }
                ]
            })
        };
    });

    await withServer(async (baseUrl) => {
        const response = await getJson(
            baseUrl,
            '/api/weather/locations?name=Test%20Town'
        );

        assert.equal(response.status, 200);
        assert.deepEqual(response.body, {
            success: true,
            locations: [{
                id: 123,
                name: 'Test Town',
                latitude: 12.34,
                longitude: 56.78,
                admin1: 'Test District',
                admin2: 'Test County',
                country: 'India'
            }]
        });
    });

    assert.equal(providerURL.hostname, 'geocoding-api.open-meteo.com');
    assert.equal(providerURL.searchParams.get('name'), 'Test Town');
});
