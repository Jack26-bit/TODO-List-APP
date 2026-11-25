import assert from 'node:assert/strict';
import http from 'node:http';
import { createApiApp } from '../server.js';
import { closePool, isDatabaseConfigured } from '../config/database.js';

function request(server, method, path, body = null) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const payload = body !== null ? JSON.stringify(body) : null;

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: address.port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          try {
            const parsed = raw ? JSON.parse(raw) : null;
            resolve({ status: res.statusCode, body: parsed });
          } catch (err) {
            reject(err);
          }
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  const app = createApiApp();
  const server = await new Promise((resolve) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
  });

  const results = [];

  try {
    // 1. Validation & Error Handling Tests (run regardless of DATABASE_URL)
    const invalidIdGet = await request(server, 'GET', '/api/tasks/not-a-uuid');
    assert.equal(invalidIdGet.status, 400);
    assert.equal(invalidIdGet.body.error.code, 'INVALID_ID');
    results.push('PASS: GET /api/tasks/:id rejects invalid UUID with 400');

    const missingTitlePost = await request(server, 'POST', '/api/tasks', {
      title: '   ',
      priority: 'High',
    });
    assert.equal(missingTitlePost.status, 400);
    assert.equal(missingTitlePost.body.error.code, 'VALIDATION_ERROR');
    results.push('PASS: POST /api/tasks rejects empty title with 400');

    const invalidPriorityPost = await request(server, 'POST', '/api/tasks', {
      title: 'Valid title',
      priority: 'Urgent',
    });
    assert.equal(invalidPriorityPost.status, 400);
    results.push('PASS: POST /api/tasks rejects invalid priority with 400');

    const invalidStatusPatch = await request(
      server,
      'PATCH',
      '/api/tasks/00000000-0000-0000-0000-000000000000/status',
      { status: 'Archived' }
    );
    assert.equal(invalidStatusPatch.status, 400);
    results.push('PASS: PATCH /api/tasks/:id/status rejects invalid status with 400');

    const unknownRoute = await request(server, 'GET', '/api/unknown-endpoint');
    assert.equal(unknownRoute.status, 404);
    results.push('PASS: Unknown /api route returns 404');

    // 2. Database-backed CRUD End-to-End Tests (when DATABASE_URL is configured)
    if (!isDatabaseConfigured()) {
      const unconfigured = await request(server, 'GET', '/api/tasks');
      assert.equal(unconfigured.status, 503);
      assert.equal(unconfigured.body.error.code, 'DATABASE_NOT_CONFIGURED');
      results.push('PASS: Unconfigured DATABASE_URL returns graceful 503 without crashing');
      console.log('\nValidation & Error Handling Results:');
      results.forEach((r) => console.log(` - ${r}`));
      console.log(
        '\nNOTE: Live PostgreSQL CRUD tests skipped because DATABASE_URL is not set in environment.'
      );
      return;
    }

    // CREATE
    const created = await request(server, 'POST', '/api/tasks', {
      title: 'Verify Supabase PostgreSQL CRUD',
      description: 'Automated end-to-end verification task',
      category: 'Engineering',
      priority: 'High',
      status: 'Pending',
      due_date: new Date(Date.now() + 86400000).toISOString(),
    });
    assert.equal(created.status, 201);
    assert.ok(created.body.data.id);
    const taskId = created.body.data.id;
    results.push(`PASS: POST /api/tasks created task ${taskId} (201)`);

    // READ ALL
    const listRes = await request(server, 'GET', '/api/tasks?search=Supabase');
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.data.some((t) => t.id === taskId));
    results.push('PASS: GET /api/tasks retrieved created task (200)');

    // READ ONE
    const singleRes = await request(server, 'GET', `/api/tasks/${taskId}`);
    assert.equal(singleRes.status, 200);
    assert.equal(singleRes.body.data.title, 'Verify Supabase PostgreSQL CRUD');
    results.push('PASS: GET /api/tasks/:id retrieved single task (200)');

    // UPDATE (PUT)
    const updateRes = await request(server, 'PUT', `/api/tasks/${taskId}`, {
      title: 'Verify Supabase PostgreSQL CRUD (Updated)',
      description: 'Updated description',
      category: 'Operations',
      priority: 'Medium',
      status: 'In Progress',
      due_date: null,
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.title, 'Verify Supabase PostgreSQL CRUD (Updated)');
    assert.equal(updateRes.body.data.status, 'In Progress');
    results.push('PASS: PUT /api/tasks/:id updated task fields (200)');

    // UPDATE STATUS (PATCH)
    const patchRes = await request(server, 'PATCH', `/api/tasks/${taskId}/status`, {
      status: 'Completed',
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.status, 'Completed');
    results.push('PASS: PATCH /api/tasks/:id/status updated status to Completed (200)');

    // DELETE
    const deleteRes = await request(server, 'DELETE', `/api/tasks/${taskId}`);
    assert.equal(deleteRes.status, 200);
    results.push('PASS: DELETE /api/tasks/:id removed task (200)');

    // VERIFY 404 AFTER DELETE
    const afterDelete = await request(server, 'GET', `/api/tasks/${taskId}`);
    assert.equal(afterDelete.status, 404);
    results.push('PASS: GET /api/tasks/:id returns 404 after deletion');

    console.log('\nEnd-to-End API & PostgreSQL CRUD Results:');
    results.forEach((r) => console.log(` - ${r}`));
  } finally {
    await closePool();
    await new Promise((resolve) => server.close(resolve));
  }
}

runTests().catch((err) => {
  console.error('CRUD test suite failed:', err);
  process.exit(1);
});
