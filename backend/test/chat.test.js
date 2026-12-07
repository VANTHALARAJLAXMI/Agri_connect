const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { test } = require('node:test');
const jwt = require('jsonwebtoken');

const Advisory = require('../models/Advisory');
const Crop = require('../models/Crop');
const Farmer = require('../models/Farmer');
const MarketPrice = require('../models/MarketPrice');
const Scheme = require('../models/Scheme');
const { AUTH_COOKIE_NAME } = require('../config/authCookie');
const app = require('../server');

const farmerId = 'test-chat-farmer';
const farmer = {
    _id: { toString: () => farmerId },
    role: 'farmer',
    accountStatus: 'active',
    name: 'Test Farmer',
    email: 'farmer@example.test'
};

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

const sessionHeaders = () => ({
    Cookie: `${AUTH_COOKIE_NAME}=${jwt.sign({ id: farmerId }, process.env.JWT_SECRET)}`,
    Origin: new URL(process.env.CLIENT_URL || 'http://localhost:3000').origin
});

const postJson = (baseUrl, body, headers = {}) => {
    const target = new URL('/api/chat/message', baseUrl);
    return new Promise((resolve, reject) => {
        const request = http.request(target, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...headers
            }
        }, (response) => {
            let responseBody = '';
            response.setEncoding('utf8');
            response.on('data', (chunk) => { responseBody += chunk; });
            response.on('end', () => {
                resolve({
                    status: response.statusCode,
                    headers: response.headers,
                    body: JSON.parse(responseBody)
                });
            });
        });
        request.on('error', reject);
        request.end(JSON.stringify(body));
    });
};

const postMultipart = (baseUrl, fields, file, headers = {}) => {
    const boundary = '----AgriConnectChatTestBoundary';
    const parts = [];
    Object.entries(fields).forEach(([name, value]) => {
        parts.push(Buffer.from(
            `--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`
        ));
    });
    if (file) {
        parts.push(Buffer.from(
            `--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="${file.name}"\r\nContent-Type: ${file.type}\r\n\r\n`
        ));
        parts.push(file.data);
        parts.push(Buffer.from('\r\n'));
    }
    parts.push(Buffer.from(`--${boundary}--\r\n`));
    const requestBody = Buffer.concat(parts);
    const target = new URL('/api/chat/message', baseUrl);

    return new Promise((resolve, reject) => {
        const request = http.request(target, {
            method: 'POST',
            headers: {
                'Content-Type': `multipart/form-data; boundary=${boundary}`,
                'Content-Length': requestBody.length,
                ...headers
            }
        }, (response) => {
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
        request.end(requestBody);
    });
};

const restoreEnvironmentVariable = (t, name) => {
    const originalValue = process.env[name];
    t.after(() => {
        if (originalValue === undefined) {
            delete process.env[name];
        } else {
            process.env[name] = originalValue;
        }
    });
};

const mockFarmerLookup = (t, profile = farmer) => {
    t.mock.method(Farmer, 'findById', () => ({
        select: async () => profile
    }));
};

const makeQuery = (records) => ({
    sort() {
        return this;
    },
    limit() {
        return this;
    },
    lean: async () => records
});

const mockChatContext = (t, records = {}) => {
    t.mock.method(MarketPrice, 'find', () => makeQuery(records.marketPrices || []));
    t.mock.method(Scheme, 'find', () => makeQuery(records.schemes || []));
    t.mock.method(Crop, 'find', () => makeQuery(records.crops || []));
    t.mock.method(Advisory, 'find', () => makeQuery(records.advisories || []));
};

test('chat API requires an authenticated farmer session', async () => {
    await withServer(async (baseUrl) => {
        const response = await postJson(baseUrl, {
            message: 'How can I improve my crop yield?',
            userId: farmerId
        });
        assert.equal(response.status, 401);
        assert.match(response.body.message, /authentication token required/i);
    });
});

test('chat API rejects a userId that does not match the session', async (t) => {
    mockFarmerLookup(t);

    await withServer(async (baseUrl) => {
        const response = await postJson(baseUrl, {
            message: 'How can I improve my crop yield?',
            userId: 'another-user'
        }, sessionHeaders());
        assert.equal(response.status, 403);
        assert.equal(response.body.success, false);
    });
});

test('chat API rejects empty messages before calling the provider', async (t) => {
    mockFarmerLookup(t);
    let providerCalled = false;
    t.mock.method(global, 'fetch', async () => {
        providerCalled = true;
        throw new Error('The provider must not be called for an empty message');
    });

    await withServer(async (baseUrl) => {
        const response = await postJson(baseUrl, {
            message: '   ',
            userId: farmerId
        }, sessionHeaders());

        assert.equal(response.status, 400);
        assert.equal(response.body.message, 'A message or leaf photo is required');
        assert.equal(providerCalled, false);
    });
});

test('chat API forwards a leaf photo and multipart conversation history to the vision model', async (t) => {
    restoreEnvironmentVariable(t, 'OPENAI_API_KEY');
    restoreEnvironmentVariable(t, 'OPENAI_MODEL');
    process.env.OPENAI_API_KEY = 'test-only-openai-key';
    process.env.OPENAI_MODEL = 'gpt-4o-mini';
    mockFarmerLookup(t);
    mockChatContext(t);

    let providerBody;
    t.mock.method(global, 'fetch', async (_url, options) => {
        providerBody = JSON.parse(options.body);
        return {
            ok: true,
            json: async () => ({
                choices: [{ message: { content: 'The leaf has visible spots; confirm the crop and symptoms.' } }]
            })
        };
    });

    await withServer(async (baseUrl) => {
        const response = await postMultipart(baseUrl, {
            message: 'What might be causing these spots?',
            userId: farmerId,
            history: JSON.stringify([{ role: 'model', text: 'Which crop is affected?' }])
        }, {
            name: 'leaf.jpg',
            type: 'image/jpeg',
            data: Buffer.from([0xff, 0xd8, 0xff, 0xd9])
        }, sessionHeaders());

        assert.equal(response.status, 200);
        assert.equal(response.body.success, true);
    });

    assert.equal(providerBody.model, 'gpt-4o-mini');
    assert.deepEqual(providerBody.messages[2], {
        role: 'assistant',
        content: 'Which crop is affected?'
    });
    const userContent = providerBody.messages.at(-1).content;
    assert.equal(userContent[0].text, 'What might be causing these spots?');
    assert.equal(
        userContent[1].image_url.url,
        'data:image/jpeg;base64,/9j/2Q=='
    );
    assert.match(providerBody.messages[0].content, /not.*definitive diagnosis/i);
});

test('chat API explains when the configured model rejects a leaf photo', async (t) => {
    restoreEnvironmentVariable(t, 'OPENAI_API_KEY');
    process.env.OPENAI_API_KEY = 'test-only-openai-key';
    restoreEnvironmentVariable(t, 'OPENAI_MODEL');
    process.env.OPENAI_MODEL = 'text-only-model';
    mockFarmerLookup(t);
    mockChatContext(t);
    t.mock.method(global, 'fetch', async () => ({
        ok: false,
        status: 400,
        headers: { get: () => 'req_test_safe_id' },
        json: async () => ({
            error: { code: 'invalid_image', type: 'invalid_request_error' }
        })
    }));

    await withServer(async (baseUrl) => {
        const response = await postMultipart(baseUrl, {
            message: 'What is wrong with this leaf?',
            userId: farmerId,
            history: '[]'
        }, {
            name: 'leaf.jpg',
            type: 'image/jpeg',
            data: Buffer.from([0xff, 0xd8, 0xff, 0xd9])
        }, sessionHeaders());

        assert.equal(response.status, 400);
        assert.match(response.body.message, /OPENAI_MODEL supports image input/i);
    });
});

test('chat API grounds replies in site schemes, market records, advisories, and registered-location weather', async (t) => {
    restoreEnvironmentVariable(t, 'OPENAI_API_KEY');
    process.env.OPENAI_API_KEY = 'test-only-openai-key';
    const farmerProfile = {
        ...farmer,
        locationDetails: {
            state: 'Andhra Pradesh',
            district: 'Alluri Sitharama Raju',
            subdistrict: 'Araku Valley',
            village: 'Araku Valley'
        }
    };
    mockFarmerLookup(t, farmerProfile);
    mockChatContext(t, {
        marketPrices: [{
            cropName: 'Paddy',
            marketName: 'Paderu Market',
            price: 2480,
            unit: 'quintal',
            date: new Date('2026-12-06T00:00:00.000Z')
        }],
        schemes: [{
            schemeName: 'AgriConnect Sample Scheme',
            description: 'Site-listed scheme description.',
            eligibility: 'Site-listed eligibility only.',
            benefits: 'Site-listed benefits.',
            applicationLink: 'https://example.test/scheme'
        }],
        crops: [{
            cropName: 'Paddy',
            soilType: 'Clay',
            season: 'Kharif',
            description: 'Site-listed crop details.',
            suitableLocations: ['Paderu']
        }],
        advisories: [{
            title: 'Published leaf advisory',
            body: 'Inspect the leaf underside and contact the local officer.',
            cropName: 'Paddy',
            createdAt: new Date('2026-12-05T00:00:00.000Z')
        }]
    });

    let providerBody;
    t.mock.method(global, 'fetch', async (url, options) => {
        const requestURL = new URL(String(url));
        if (requestURL.hostname === 'geocoding-api.open-meteo.com') {
            assert.equal(requestURL.searchParams.get('name'), 'Araku Valley');
            assert.equal(requestURL.searchParams.get('countryCode'), 'IN');
            return {
                ok: true,
                json: async () => ({
                    results: [{
                        id: 1,
                        name: 'Araku Valley',
                        latitude: 18.33,
                        longitude: 82.87,
                        admin1: 'Andhra Pradesh',
                        admin2: 'Alluri Sitharama Raju',
                        country: 'India'
                    }]
                })
            };
        }
        if (requestURL.hostname === 'api.open-meteo.com') {
            return {
                ok: true,
                json: async () => ({
                    latitude: 18.33,
                    longitude: 82.87,
                    timezone: 'Asia/Kolkata',
                    current: {
                        time: '2026-12-07T10:00',
                        temperature_2m: 29,
                        relative_humidity_2m: 60,
                        apparent_temperature: 31,
                        precipitation: 0,
                        rain: 0,
                        weather_code: 61,
                        wind_speed_10m: 5
                    },
                    current_units: { temperature_2m: '°C' },
                    daily: {
                        time: ['2026-12-07'],
                        weather_code: [61],
                        temperature_2m_max: [30],
                        temperature_2m_min: [22],
                        precipitation_sum: [2],
                        precipitation_probability_max: [65]
                    },
                    daily_units: { temperature_2m_max: '°C' }
                })
            };
        }

        providerBody = JSON.parse(options.body);
        return {
            ok: true,
            json: async () => ({
                choices: [{ message: { content: 'The site has a Paderu price record dated December 6.' } }]
            })
        };
    });

    await withServer(async (baseUrl) => {
        const response = await postJson(baseUrl, {
            message: 'What is the Paddy price and weather?',
            userId: farmerId
        }, sessionHeaders());
        assert.equal(response.status, 200);
    });

    const websiteData = providerBody.messages[1].content;
    assert.match(websiteData, /Paderu Market/);
    assert.match(websiteData, /"price":2480/);
    assert.match(websiteData, /AgriConnect Sample Scheme/);
    assert.match(websiteData, /Published leaf advisory/);
    assert.match(websiteData, /"temperature_2m":29/);
    assert.match(websiteData, /"weather_code":61/);
    assert.equal(websiteData.includes('farmer@example.test'), false);
    assert.equal(websiteData.includes('Andhra Pradesh'), false);
    assert.equal(websiteData.includes('"latitude":18.33'), false);
});

test('chat API rejects unsupported leaf photo types', async (t) => {
    mockFarmerLookup(t);
    mockChatContext(t);
    let providerCalled = false;
    t.mock.method(global, 'fetch', async () => {
        providerCalled = true;
        throw new Error('The provider must not be called for an unsupported image');
    });

    await withServer(async (baseUrl) => {
        const response = await postMultipart(baseUrl, {
            message: 'Please inspect this photo.',
            userId: farmerId
        }, {
            name: 'leaf.txt',
            type: 'text/plain',
            data: Buffer.from('not an image')
        }, sessionHeaders());

        assert.equal(response.status, 415);
        assert.match(response.body.message, /JPEG, PNG, or WebP/i);
        assert.equal(providerCalled, false);
    });
});

test('chat API rejects leaf photos larger than 5 MB', async (t) => {
    mockFarmerLookup(t);

    await withServer(async (baseUrl) => {
        const response = await postMultipart(baseUrl, {
            message: 'Please inspect this photo.',
            userId: farmerId
        }, {
            name: 'large-leaf.jpg',
            type: 'image/jpeg',
            data: Buffer.alloc(5 * 1024 * 1024 + 1)
        }, sessionHeaders());

        assert.equal(response.status, 413);
        assert.match(response.body.message, /5 MB or smaller/i);
    });
});

test('chat API rejects malformed multipart conversation history', async (t) => {
    mockFarmerLookup(t);
    let providerCalled = false;
    t.mock.method(global, 'fetch', async () => {
        providerCalled = true;
        throw new Error('The provider must not be called for malformed history');
    });

    await withServer(async (baseUrl) => {
        const response = await postMultipart(baseUrl, {
            message: 'Please inspect this photo.',
            userId: farmerId,
            history: '{bad json'
        }, null, sessionHeaders());

        assert.equal(response.status, 400);
        assert.match(response.body.message, /valid JSON array/i);
        assert.equal(providerCalled, false);
    });
});

test('chat API returns an explicit configuration error when no provider key exists', async (t) => {
    restoreEnvironmentVariable(t, 'OPENAI_API_KEY');
    delete process.env.OPENAI_API_KEY;
    mockFarmerLookup(t);

    await withServer(async (baseUrl) => {
        const response = await postJson(baseUrl, {
            message: 'How can I improve my crop yield?',
            userId: farmerId
        }, sessionHeaders());
        assert.equal(response.status, 503);
        assert.deepEqual(response.body, {
            success: false,
            message: 'AI chat is not configured. Set OPENAI_API_KEY in backend/.env.'
        });
    });
});

const providerFailureCases = [
    {
        name: 'invalid OpenAI credentials',
        status: 401,
        error: { code: 'invalid_api_key', type: 'authentication_error' },
        expectedStatus: 502,
        expectedMessage: /OPENAI_API_KEY/
    },
    {
        name: 'OpenAI quota exhaustion',
        status: 429,
        error: { code: 'insufficient_quota', type: 'insufficient_quota' },
        expectedStatus: 503,
        expectedMessage: /quota.*billing/i
    },
    {
        name: 'a temporary OpenAI rate limit',
        status: 429,
        error: { code: 'rate_limit_exceeded', type: 'requests' },
        expectedStatus: 429,
        retryAfter: '7',
        expectedMessage: /wait 7 seconds.*project rate limits and usage/i
    },
    {
        name: 'an unavailable OpenAI model',
        status: 404,
        error: { code: 'model_not_found', type: 'invalid_request_error' },
        expectedStatus: 503,
        expectedMessage: /OPENAI_MODEL/
    }
];

for (const scenario of providerFailureCases) {
    test(`chat API explains ${scenario.name}`, async (t) => {
        restoreEnvironmentVariable(t, 'OPENAI_API_KEY');
        process.env.OPENAI_API_KEY = 'test-only-openai-key';
        mockFarmerLookup(t);
        mockChatContext(t);
        t.mock.method(global, 'fetch', async () => ({
            ok: false,
            status: scenario.status,
            headers: {
                get: (name) => name === 'x-request-id'
                    ? 'req_test_safe_id'
                    : name === 'retry-after'
                        ? scenario.retryAfter || null
                        : null
            },
            json: async () => ({ error: scenario.error })
        }));

        await withServer(async (baseUrl) => {
            const response = await postJson(baseUrl, {
                message: 'Hi',
                userId: farmerId
            }, sessionHeaders());

            assert.equal(response.status, scenario.expectedStatus);
            assert.equal(response.body.success, false);
            assert.match(response.body.message, scenario.expectedMessage);
            assert.equal(JSON.stringify(response.body).includes('test-only-openai-key'), false);
            if (scenario.retryAfter) {
                assert.equal(response.headers['retry-after'], scenario.retryAfter);
                assert.equal(response.body.retryAfterSeconds, Number(scenario.retryAfter));
            }
        });
    });
}

test('chat API reports provider network failures specifically', async (t) => {
    restoreEnvironmentVariable(t, 'OPENAI_API_KEY');
    process.env.OPENAI_API_KEY = 'test-only-openai-key';
    mockFarmerLookup(t);
    mockChatContext(t);
    t.mock.method(global, 'fetch', async () => {
        throw Object.assign(new Error('network details stay in the server'), {
            code: 'ECONNRESET'
        });
    });

    await withServer(async (baseUrl) => {
        const response = await postJson(baseUrl, {
            message: 'Hi',
            userId: farmerId
        }, sessionHeaders());

        assert.equal(response.status, 502);
        assert.match(response.body.message, /connect to OpenAI/i);
        assert.equal(JSON.stringify(response.body).includes('ECONNRESET'), false);
    });
});

test('chat API reports provider timeouts specifically', async (t) => {
    restoreEnvironmentVariable(t, 'OPENAI_API_KEY');
    process.env.OPENAI_API_KEY = 'test-only-openai-key';
    mockFarmerLookup(t);
    mockChatContext(t);
    t.mock.method(global, 'fetch', async () => {
        throw Object.assign(new Error('aborted'), { name: 'AbortError' });
    });

    await withServer(async (baseUrl) => {
        const response = await postJson(baseUrl, {
            message: 'Hi',
            userId: farmerId
        }, sessionHeaders());

        assert.equal(response.status, 504);
        assert.match(response.body.message, /timed out after 20 seconds/i);
    });
});

test('chat API returns the OpenAI reply without exposing provider credentials', async (t) => {
    restoreEnvironmentVariable(t, 'OPENAI_API_KEY');
    restoreEnvironmentVariable(t, 'OPENAI_MODEL');
    process.env.OPENAI_API_KEY = 'test-only-openai-key';
    process.env.OPENAI_MODEL = 'test-only-model';
    mockFarmerLookup(t);
    mockChatContext(t);

    let providerUrl;
    let providerOptions;
    t.mock.method(global, 'fetch', async (url, options) => {
        providerUrl = url;
        providerOptions = options;
        return {
            ok: true,
            json: async () => ({
                choices: [{
                    message: { content: 'Use healthy seed and test the soil.' }
                }]
            })
        };
    });

    await withServer(async (baseUrl) => {
        const response = await postJson(baseUrl, {
            message: 'How can I improve my crop yield?',
            userId: farmerId,
            history: [{ role: 'model', text: 'Tell me your crop and location.' }]
        }, sessionHeaders());

        assert.equal(response.status, 200);
        assert.deepEqual(response.body, {
            success: true,
            reply: 'Use healthy seed and test the soil.'
        });
    });

    assert.equal(providerUrl, 'https://api.openai.com/v1/chat/completions');
    assert.equal(providerOptions.headers.Authorization, 'Bearer test-only-openai-key');
    const providerBody = JSON.parse(providerOptions.body);
    assert.equal(providerBody.model, 'test-only-model');
    assert.equal(providerBody.messages.at(-1).content, 'How can I improve my crop yield?');
    assert.equal(providerBody.messages[2].role, 'assistant');
    assert.equal(providerBody.messages.some((item) => item.content === farmerId), false);
});
