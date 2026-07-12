import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Service } from './entities/service.entity';
import { ServicesService } from './services.service';

describe('ServicesService', () => {
  let service: ServicesService;

  const repository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    softRemove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ServicesService,
        { provide: getRepositoryToken(Service), useValue: repository },
      ],
    }).compile();

    service = module.get<ServicesService>(ServicesService);
  });

  it('creates a service with normalized price precision', async () => {
    repository.create.mockImplementation((value) => value);
    repository.save.mockImplementation((value) => Promise.resolve(value));

    await expect(
      service.create({
        title: 'Consultation',
        duration: 60,
        price: 49,
      }),
    ).resolves.toMatchObject({ price: '49.00' });
  });

  it('throws NotFoundException when service does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.findOne('66f1fc75-05ce-47d9-9442-684d5d18778e'),
    ).rejects.toThrow(NotFoundException);
  });
});
