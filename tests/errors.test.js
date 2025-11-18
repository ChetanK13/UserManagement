const request = require('supertest');
const { app, sequelize } = require('../server');

describe('404 Error Handling', () => {
  it('should return 404 for non-existent route', async () => {
    const response = await request(app)
      .get('/api/nonexistent');

    expect(response.statusCode).toBe(404);
    expect(response.body).toHaveProperty('success', false);
    expect(response.body).toHaveProperty('message');
  });

  it('should return 404 for POST to non-existent endpoint', async () => {
    const response = await request(app)
      .post('/api/nonexistent')
      .send({ test: 'data' });

    expect(response.statusCode).toBe(404);
  });
});

describe('Missing Authorization Header', () => {
  it('should return 401 when accessing protected route without token', async () => {
    const response = await request(app)
      .get('/api/users');

    expect(response.statusCode).toBe(401);
  });

  it('should return 401 for invalid token format', async () => {
    const response = await request(app)
      .get('/api/users')
      .set('Authorization', 'Bearer invalid.token');

    expect(response.statusCode).toBe(401);
  });
});
