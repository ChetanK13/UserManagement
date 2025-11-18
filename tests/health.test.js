const request = require('supertest');
const { app } = require('../server');

describe('Health Check', () => {
  it('should return 200 OK', async () => {
    const response = await request(app)
      .get('/health');

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('status', 'OK');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('uptime');
  });

  it('should return valid timestamp', async () => {
    const response = await request(app)
      .get('/health');

    expect(response.statusCode).toBe(200);
    const timestamp = new Date(response.body.timestamp);
    expect(timestamp instanceof Date && !isNaN(timestamp)).toBe(true);
  });

  it('should return positive uptime', async () => {
    const response = await request(app)
      .get('/health');

    expect(response.statusCode).toBe(200);
    expect(response.body.uptime).toBeGreaterThan(0);
  });
});
