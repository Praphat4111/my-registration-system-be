import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { mkdtemp, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Registration API (e2e)', () => {
  let app: INestApplication;
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'registration-api-'));
    process.env.DATA_DIR = join(tempDir, 'data');
    process.env.UPLOAD_DIR = join(tempDir, 'uploads');
    process.env.JWT_SECRET = 'test-secret';
    process.env.ADMIN_USERNAME = 'admin';
    process.env.ADMIN_PASSWORD = 'secret123';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    await rm(tempDir, { recursive: true, force: true });
  });

  it('creates, looks up, protects admin routes, and returns a PDF tag', async () => {
    const created = await request(app.getHttpServer())
      .post('/registrations')
      .field('fullName', 'Jane Doe')
      .field('email', 'jane@example.com')
      .field('phone', '0800000000')
      .field('organization', 'Example Co')
      .field('jobTitle', 'Manager')
      .field('ticketType', 'Standard')
      .field('dietaryRequirement', 'None')
      .field('emergencyContactName', 'John Doe')
      .field('emergencyContactPhone', '0811111111')
      .field('password', 'password123')
      .attach('documents', Buffer.from('%PDF-1.4'), {
        filename: 'support.pdf',
        contentType: 'application/pdf',
      })
      .expect(201);

    expect(created.body.referenceCode).toMatch(/^REG-\d{4}-[A-F0-9]{6}$/);

    await request(app.getHttpServer())
      .post('/registrations/lookup')
      .send({
        referenceCode: created.body.referenceCode,
        password: 'wrong-password',
      })
      .expect(401);

    const lookup = await request(app.getHttpServer())
      .post('/registrations/lookup')
      .send({
        referenceCode: created.body.referenceCode,
        password: 'password123',
      })
      .expect(201);

    expect(lookup.body.registration.passwordHash).toBeUndefined();
    expect(lookup.body.token).toBeDefined();

    await request(app.getHttpServer()).get('/admin/registrations').expect(401);

    const login = await request(app.getHttpServer())
      .post('/admin/login')
      .send({ username: 'admin', password: 'secret123' })
      .expect(201);

    await request(app.getHttpServer())
      .get('/admin/registrations')
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toHaveLength(1);
        expect(body[0].passwordHash).toBeUndefined();
      });

    await request(app.getHttpServer())
      .get(`/admin/registrations/${created.body.id}/tag.pdf`)
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect('Content-Type', /application\/pdf/)
      .expect(200);
  });
});
