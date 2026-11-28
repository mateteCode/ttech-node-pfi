import test from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_key';
process.env.AUTH_EMAIL = 'admin@techlab.com';
process.env.AUTH_PASSWORD = 'secret123';

const { default: app } = await import('../index.js');
const productsController = await import('../src/controllers/products.controller.js');
const productsService = await import('../src/services/products.service.js');

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
  return res;
};

async function withServer(fn) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('HTTP routes: 404 on unknown route and 400 on malformed JSON', async () => {
  await withServer(async (baseUrl) => {
    const res404 = await fetch(`${baseUrl}/ruta-inexistente`);
    assert.equal(res404.status, 404);
    const data404 = await res404.json();
    assert.match(data404.error, /Ruta no encontrada/);

    const res400 = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad json',
    });
    assert.equal(res400.status, 400);
  });
});

test('Auth & JWT middleware: login validation and protected route enforcement', async () => {
  await withServer(async (baseUrl) => {
    const missingRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@techlab.com' }),
    });
    assert.equal(missingRes.status, 400);

    const invalidRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@techlab.com', password: 'wrong' }),
    });
    assert.equal(invalidRes.status, 401);

    const validRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@techlab.com', password: 'secret123' }),
    });
    assert.equal(validRes.status, 200);
    const { token } = await validRes.json();
    assert.ok(token);

    const noTokenRes = await fetch(`${baseUrl}/api/products/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Mouse', price: 100 }),
    });
    assert.equal(noTokenRes.status, 401);

    const badTokenRes = await fetch(`${baseUrl}/api/products/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer invalid.jwt.token',
      },
      body: JSON.stringify({ name: 'Mouse', price: 100 }),
    });
    assert.equal(badTokenRes.status, 403);

    const badDeleteRes = await fetch(`${baseUrl}/api/products/123`, {
      method: 'DELETE',
    });
    assert.equal(badDeleteRes.status, 401);

    // Valid token passes middleware and hits controller validation (400 on missing name)
    const authedBadBody = await fetch(`${baseUrl}/api/products/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ price: 100 }),
    });
    assert.equal(authedBadBody.status, 400);
  });
});

test('Products controllers: CRUD status codes and error handling', async () => {
  const mockService = {
    async getAllProductsService() {
      return [{ id: '1', name: 'Teclado', price: 50 }];
    },
    async getProductByIdService(id) {
      return id === '1' ? { id: '1', name: 'Teclado', price: 50 } : null;
    },
    async createProductService(data) {
      return { id: '2', ...data };
    },
    async deleteProductService(id) {
      return id === '1';
    },
  };

  // getAllProducts -> 200
  const resAll = createMockRes();
  await productsController.getAllProducts({}, resAll, mockService);
  assert.equal(resAll.statusCode, 200);
  assert.equal(resAll.body.length, 1);

  // getProductById -> 200 & 404
  const resFound = createMockRes();
  await productsController.getProductById({ params: { id: '1' } }, resFound, mockService);
  assert.equal(resFound.statusCode, 200);
  assert.equal(resFound.body.name, 'Teclado');

  const resNotFound = createMockRes();
  await productsController.getProductById({ params: { id: '999' } }, resNotFound, mockService);
  assert.equal(resNotFound.statusCode, 404);

  // createProduct -> 400 & 201
  const resBadCreate = createMockRes();
  await productsController.createProduct({ body: {} }, resBadCreate, mockService);
  assert.equal(resBadCreate.statusCode, 400);

  const resCreate = createMockRes();
  await productsController.createProduct(
    { body: { name: 'Monitor', price: 300 } },
    resCreate,
    mockService
  );
  assert.equal(resCreate.statusCode, 201);
  assert.equal(resCreate.body.product.id, '2');

  // deleteProduct -> 404 & 200
  const resDeleteMissing = createMockRes();
  await productsController.deleteProduct({ params: { id: '999' } }, resDeleteMissing, mockService);
  assert.equal(resDeleteMissing.statusCode, 404);

  const resDeleteOk = createMockRes();
  await productsController.deleteProduct({ params: { id: '1' } }, resDeleteOk, mockService);
  assert.equal(resDeleteOk.statusCode, 200);

  // 500 when service throws
  const failingService = {
    async getAllProductsService() {
      throw new Error('Firestore down');
    },
  };
  const res500 = createMockRes();
  await productsController.getAllProducts({}, res500, failingService);
  assert.equal(res500.statusCode, 500);
});

test('Products service delegates to model', async () => {
  const fakeModel = {
    async getAllProducts() {
      return [{ id: 'a' }];
    },
    async getProductById(id) {
      return { id };
    },
    async createProduct(data) {
      return { id: 'b', ...data };
    },
    async deleteProduct() {
      return true;
    },
  };

  assert.deepEqual(await productsService.getAllProductsService(fakeModel), [{ id: 'a' }]);
  assert.deepEqual(await productsService.getProductByIdService('x', fakeModel), { id: 'x' });
  assert.deepEqual(await productsService.createProductService({ name: 'P' }, fakeModel), {
    id: 'b',
    name: 'P',
  });
  assert.equal(await productsService.deleteProductService('x', fakeModel), true);
});

