const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { once } = require('node:events');
const { test } = require('node:test');
const jwt = require('jsonwebtoken');

const Farmer = require('../models/Farmer');
const Product = require('../models/Product');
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

const farmerId = 'test-product-image-farmer';
const farmer = {
    _id: { toString: () => farmerId },
    role: 'farmer',
    accountStatus: 'active',
    name: 'Test Farmer',
    email: 'farmer@example.test',
    location: 'Test Village'
};
const farmerCookie = () => {
    const token = jwt.sign({ id: farmerId }, process.env.JWT_SECRET);
    return `${AUTH_COOKIE_NAME}=${token}`;
};

const productForm = (includeImage = true) => {
    const form = new FormData();
    form.set('name', 'Fresh tomatoes');
    form.set('category', 'Vegetables');
    form.set('price', '35');
    form.set('quantity', '20');
    form.set('unit', 'kg');
    form.set('location', 'Test Village');
    if (includeImage) {
        form.set(
            'image',
            new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47])], { type: 'image/png' }),
            'tomatoes.png'
        );
    }
    return form;
};

const postHeaders = () => ({
    Cookie: farmerCookie(),
    Origin: new URL(process.env.CLIENT_URL || 'http://localhost:3000').origin
});

test('farmer product upload stores a photo path and serves it to buyers', async (t) => {
    t.mock.method(Farmer, 'findById', () => ({
        select: async () => farmer
    }));
    let created;
    t.mock.method(Product, 'create', async (details) => {
        created = { _id: 'product-image-1', ...details };
        return created;
    });

    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/products`, {
            method: 'POST',
            headers: postHeaders(),
            body: productForm()
        });
        assert.equal(response.status, 201);
        const { product } = await response.json();
        assert.match(product.image, /^\/uploads\/products\/[a-f0-9]{32}\.png$/);
        assert.equal(created.name, 'Fresh tomatoes');

        const imagePath = path.join(__dirname, '..', product.image.slice(1));
        try {
            const imageResponse = await fetch(`${baseUrl}${product.image}`);
            assert.equal(imageResponse.status, 200);
            assert.match(imageResponse.headers.get('content-type'), /image\/png/);
            assert.equal(
                imageResponse.headers.get('cross-origin-resource-policy'),
                'cross-origin'
            );
            await imageResponse.arrayBuffer();
        } finally {
            await fs.unlink(imagePath);
        }
    });
});

test('farmer product upload requires an image and rejects unsupported formats', async (t) => {
    t.mock.method(Farmer, 'findById', () => ({
        select: async () => farmer
    }));
    const createProduct = t.mock.method(Product, 'create', async () => ({}));

    await withServer(async (baseUrl) => {
        const missingImage = await fetch(`${baseUrl}/api/products`, {
            method: 'POST',
            headers: {
                ...postHeaders(),
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: 'Fresh tomatoes',
                category: 'Vegetables',
                price: 35,
                quantity: 20,
                unit: 'kg',
                location: 'Test Village'
            })
        });
        assert.equal(missingImage.status, 400);
        assert.match((await missingImage.json()).message, /photo is required/i);

        const unsupportedForm = productForm(false);
        unsupportedForm.set(
            'image',
            new Blob(['not an image'], { type: 'text/plain' }),
            'notes.txt'
        );
        const unsupported = await fetch(`${baseUrl}/api/products`, {
            method: 'POST',
            headers: postHeaders(),
            body: unsupportedForm
        });
        assert.equal(unsupported.status, 400);
        assert.match((await unsupported.json()).message, /JPEG, PNG, or WebP/i);
        assert.equal(createProduct.mock.calls.length, 0);
    });
});

test('marketplace filters product listings by price, stock, and location', async (t) => {
    let capturedFilter;
    t.mock.method(Product, 'find', (filter) => {
        capturedFilter = filter;
        const query = {
            populate() { return this; },
            sort() { return this; },
            limit: async () => []
        };
        return query;
    });

    await withServer(async (baseUrl) => {
        const response = await fetch(
            `${baseUrl}/api/products?search=tomato&category=Vegetables&minPrice=10&maxPrice=60&minQuantity=5&location=Paderu`
        );
        assert.equal(response.status, 200);
        assert.deepEqual((await response.json()).products, []);
        assert.equal(capturedFilter.category, 'Vegetables');
        assert.match(capturedFilter.name.$regex, /tomato/i);
        assert.deepEqual(capturedFilter.price, { $gte: 10, $lte: 60 });
        assert.deepEqual(capturedFilter.quantity, { $gt: 0, $gte: 5 });
        assert.match(capturedFilter.location.$regex, /Paderu/i);
    });
});

test('marketplace rejects invalid filter ranges instead of silently ignoring them', async (t) => {
    const findProducts = t.mock.method(Product, 'find', async () => []);
    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/products?minPrice=75&maxPrice=20`);
        assert.equal(response.status, 400);
        assert.match((await response.json()).message, /minimum price cannot exceed maximum/i);
        assert.equal(findProducts.mock.calls.length, 0);
    });
});
