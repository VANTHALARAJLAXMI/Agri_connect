const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const bcrypt = require('bcryptjs');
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

const makeUser = (role, password = '') => ({
    _id: { toString: () => `test-${role}-id` },
    name: `Test ${role}`,
    email: `${role}@example.test`,
    password,
    role,
    accountStatus: 'active',
    phone: '1234567890',
    location: 'Test location',
    locationDetails: {}
});

const origin = () => new URL(
    process.env.CLIENT_URL || 'http://localhost:3000'
).origin;

const loginRequest = (baseUrl, path, email, password) => fetch(
    `${baseUrl}${path}`,
    {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    }
);

test('public registration rejects administrator and officer accounts', async () => {
    await withServer(async (baseUrl) => {
        for (const role of ['admin', 'officer']) {
            const response = await fetch(`${baseUrl}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: 'Restricted role',
                    email: `${role}@example.test`,
                    phone: '1234567890',
                    password: 'a-secure-password',
                    role
                })
            });

            assert.equal(response.status, 400);
            assert.match((await response.json()).message, /farmer or buyer/i);
        }
    });
});

test('registration requires a village from its selected mandal and creates a login-ready hash', async (t) => {
    let createdUser;
    const checkedLocations = [];
    t.mock.method(Location, 'exists', async (filter) => {
        checkedLocations.push(filter);
        return true;
    });
    t.mock.method(Farmer, 'exists', async () => false);
    t.mock.method(Farmer, 'create', async (details) => {
        createdUser = {
            _id: { toString: () => 'registered-farmer-id' },
            ...details
        };
        return createdUser;
    });
    t.mock.method(Farmer, 'findOne', async ({ email }) => (
        email === createdUser?.email ? createdUser : null
    ));

    await withServer(async (baseUrl) => {
        const registration = {
            name: 'Test Farmer',
            email: 'new-farmer@example.test',
            phone: '1234567890',
            password: 'valid-test-password',
            role: 'farmer',
            locationDetails: {
                state: 'State One',
                stateLgdCode: 'test-state-code',
                district: 'District One',
                districtLgdCode: 'test-district-code',
                subdistrict: 'Mandal One',
                subdistrictLgdCode: 'test-subdistrict-code'
            }
        };
        const missingVillage = await fetch(`${baseUrl}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(registration)
        });
        assert.equal(missingVillage.status, 400);
        assert.match((await missingVillage.json()).message, /valid state, district, subdistrict, and village/i);

        registration.locationDetails.village = 'Village One';
        const registered = await fetch(`${baseUrl}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(registration)
        });
        assert.equal(registered.status, 201);
        assert.equal(await bcrypt.compare(registration.password, createdUser.password), true);
        const villageFilter = checkedLocations.find((filter) =>
            filter.level === 'village' &&
            filter.name === 'Village One' &&
            filter.subdistrict === 'Mandal One'
        );
        assert.ok(villageFilter);
        assert.deepEqual(villageFilter.$and, [
            {
                $or: [
                    { stateLgdCode: 'test-state-code' },
                    { stateLgdCode: { $in: [null, ''] } }
                ]
            },
            {
                $or: [
                    { districtLgdCode: 'test-district-code' },
                    { districtLgdCode: { $in: [null, ''] } }
                ]
            },
            {
                $or: [
                    { subdistrictLgdCode: 'test-subdistrict-code' },
                    { subdistrictLgdCode: { $in: [null, ''] } }
                ]
            }
        ]);

        const login = await loginRequest(
            baseUrl,
            '/api/auth/login',
            registration.email,
            registration.password
        );
        assert.equal(login.status, 200);
        assert.equal((await login.json()).user.role, 'farmer');
    });
});

test('admin login checks configured plaintext and bcrypt secrets without returning a JWT', async (t) => {
    const originalEmail = process.env.ADMIN_EMAIL;
    const originalPassword = process.env.ADMIN_PASSWORD;
    const configuredEmail = 'configured-admin@example.test';
    const admin = makeUser('admin');
    const adminLookup = t.mock.method(Farmer, 'findOne', async (filter) => (
        filter.email === configuredEmail &&
        filter.role === 'admin' &&
        filter.accountStatus === 'active'
            ? admin
            : null
    ));

    process.env.ADMIN_EMAIL = configuredEmail;
    try {
        await withServer(async (baseUrl) => {
            const plaintextPassword = 'temporary-test-admin-password';
            process.env.ADMIN_PASSWORD = plaintextPassword;
            const plaintextLogin = await loginRequest(
                baseUrl,
                '/api/auth/admin/login',
                configuredEmail,
                plaintextPassword
            );
            assert.equal(plaintextLogin.status, 200);
            const plaintextData = await plaintextLogin.json();
            assert.equal(plaintextData.user.role, 'admin');
            assert.equal(
                Object.prototype.hasOwnProperty.call(plaintextData, 'token'),
                false
            );
            assert.equal(
                /; Secure/i.test(plaintextLogin.headers.get('set-cookie')),
                process.env.NODE_ENV === 'production'
            );
            assert.match(plaintextLogin.headers.get('set-cookie'), /HttpOnly/i);
            assert.match(plaintextLogin.headers.get('set-cookie'), /SameSite=Lax/i);
            assert.equal(
                Object.prototype.hasOwnProperty.call(plaintextData.user, 'password'),
                false
            );

            const wrongPassword = await loginRequest(
                baseUrl,
                '/api/auth/admin/login',
                configuredEmail,
                `${plaintextPassword}-wrong`
            );
            assert.equal(wrongPassword.status, 401);
            await wrongPassword.json();

            const bcryptPassword = 'another-temporary-test-password';
            process.env.ADMIN_PASSWORD = await bcrypt.hash(bcryptPassword, 6);
            const bcryptLogin = await loginRequest(
                baseUrl,
                '/api/auth/admin/login',
                configuredEmail,
                bcryptPassword
            );
            assert.equal(bcryptLogin.status, 200);
            await bcryptLogin.json();

            const logout = await fetch(`${baseUrl}/api/auth/logout`, {
                method: 'POST'
            });
            assert.equal(logout.status, 200);
            assert.match(logout.headers.get('set-cookie'), new RegExp(AUTH_COOKIE_NAME));
        });
    } finally {
        if (originalEmail === undefined) delete process.env.ADMIN_EMAIL;
        else process.env.ADMIN_EMAIL = originalEmail;
        if (originalPassword === undefined) delete process.env.ADMIN_PASSWORD;
        else process.env.ADMIN_PASSWORD = originalPassword;
    }

    assert.ok(adminLookup.mock.calls.length >= 2);
});

test('farmer, buyer, and officer Mongo logins continue to use bcrypt', async (t) => {
    const password = 'test-role-login-password';
    const passwordHash = await bcrypt.hash(password, 6);
    const users = ['farmer', 'buyer', 'officer'].map((role) => makeUser(role, passwordHash));
    t.mock.method(Farmer, 'findOne', async ({ email }) => (
        users.find((user) => user.email === email) || null
    ));

    await withServer(async (baseUrl) => {
        for (const [role, path] of [
            ['farmer', '/api/auth/login'],
            ['buyer', '/api/auth/login'],
            ['officer', '/api/auth/officer/login']
        ]) {
            const user = users.find((item) => item.role === role);
            const response = await loginRequest(baseUrl, path, user.email, password);
            assert.equal(response.status, 200);
            const data = await response.json();
            assert.equal(data.user.role, role);
            assert.equal(
                Object.prototype.hasOwnProperty.call(data, 'token'),
                false
            );
            assert.match(response.headers.get('set-cookie'), /HttpOnly/i);
        }
    });
});

test('admin and officer APIs enforce role checks server-side', async (t) => {
    let activeRole = 'farmer';
    const user = {
        ...makeUser(activeRole),
        _id: { toString: () => 'test-role-user-id' }
    };
    t.mock.method(Farmer, 'findById', () => ({
        select: async () => ({ ...user, role: activeRole })
    }));

    await withServer(async (baseUrl) => {
        for (const role of ['farmer', 'buyer', 'officer', 'admin']) {
            activeRole = role;
            const token = jwt.sign(
                { id: user._id.toString() },
                process.env.JWT_SECRET
            );
            const cookieHeader = `${AUTH_COOKIE_NAME}=${token}`;

            const adminResponse = await fetch(`${baseUrl}/api/admin/officers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Cookie: cookieHeader,
                    Origin: origin()
                },
                body: JSON.stringify({})
            });
            assert.equal(adminResponse.status, role === 'admin' ? 400 : 403);
            await adminResponse.json();

            const officerResponse = await fetch(
                `${baseUrl}/api/officer/reports/test-report`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Cookie: cookieHeader,
                        Origin: origin()
                    },
                    body: JSON.stringify({})
                }
            );
            assert.equal(officerResponse.status, role === 'officer' ? 400 : 403);
            await officerResponse.json();
        }

        activeRole = 'admin';
        const bearerToken = jwt.sign(
            { id: user._id.toString() },
            process.env.JWT_SECRET
        );
        const bearerResponse = await fetch(`${baseUrl}/api/admin/officers`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${bearerToken}`
            },
            body: JSON.stringify({})
        });
        assert.equal(bearerResponse.status, 400);
        await bearerResponse.json();
    });
});

test('cookie-authenticated changes reject untrusted origins', async (t) => {
    const user = makeUser('admin');
    t.mock.method(Farmer, 'findById', () => ({
        select: async () => user
    }));
    const token = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET);

    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/admin/officers`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Cookie: `${AUTH_COOKIE_NAME}=${token}`,
                Origin: 'https://attacker.example'
            },
            body: JSON.stringify({})
        });
        assert.equal(response.status, 403);
        assert.match((await response.json()).message, /origin/i);
    });
});

test('admin and officer management endpoints reject unauthenticated requests', async () => {
    await withServer(async (baseUrl) => {
        const [adminResponse, officerResponse] = await Promise.all([
            fetch(`${baseUrl}/api/admin/summary`),
            fetch(`${baseUrl}/api/officer/summary`)
        ]);

        assert.equal(adminResponse.status, 401);
        assert.equal(officerResponse.status, 401);
        await adminResponse.json();
        await officerResponse.json();
    });
});
