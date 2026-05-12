import { mkdtemp, readFile, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthModule } from '../auth/auth.module';
import { StorageModule } from '../storage/storage.module';
import { RegistrationsService } from './registrations.service';

const validInput = {
  fullName: 'Jane Doe',
  email: 'jane@example.com',
  phone: '0800000000',
  organization: 'Example Co',
  jobTitle: 'Manager',
  ticketType: 'Standard',
  dietaryRequirement: 'None',
  emergencyContactName: 'John Doe',
  emergencyContactPhone: '0811111111',
  password: 'password123',
};

describe('RegistrationsService', () => {
  let moduleRef: TestingModule;
  let service: RegistrationsService;
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'registration-service-'));
    process.env.DATA_DIR = join(tempDir, 'data');
    process.env.UPLOAD_DIR = join(tempDir, 'uploads');
    process.env.JWT_SECRET = 'test-secret';

    moduleRef = await Test.createTestingModule({
      imports: [AuthModule, StorageModule],
      providers: [RegistrationsService],
    }).compile();

    service = moduleRef.get(RegistrationsService);
  });

  afterEach(async () => {
    await moduleRef.close();
    await rm(tempDir, { recursive: true, force: true });
  });

  it('creates a registration, stores documents, and hashes the password', async () => {
    const result = await service.create(validInput, [
      {
        originalname: 'profile.pdf',
        mimetype: 'application/pdf',
        size: 7,
        buffer: Buffer.from('content'),
      },
    ]);

    expect(result.referenceCode).toMatch(/^REG-\d{4}-[A-F0-9]{6}$/);
    const raw = await readFile(
      join(process.env.DATA_DIR as string, 'registrations.json'),
      'utf8',
    );
    const [stored] = JSON.parse(raw);
    expect(stored.passwordHash).not.toBe(validInput.password);
    expect(stored.documents).toHaveLength(1);
    await expect(readFile(stored.documents[0].path)).resolves.toBeInstanceOf(
      Buffer,
    );
  });

  it('looks up with the correct password and rejects the wrong password', async () => {
    const created = await service.create(validInput);

    await expect(
      service.lookup(created.referenceCode, validInput.password),
    ).resolves.toMatchObject({
      registration: { id: created.id, referenceCode: created.referenceCode },
    });
    await expect(
      service.lookup(created.referenceCode, 'wrong-password'),
    ).rejects.toThrow('Invalid reference code or password');
  });
});
