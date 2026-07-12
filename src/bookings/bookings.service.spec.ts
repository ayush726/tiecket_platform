import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from '../services/entities/service.entity';
import { BookingsService } from './bookings.service';
import { Booking } from './entities/booking.entity';
import { BookingStatus } from './enums/booking-status.enum';

describe('BookingsService', () => {
  let service: BookingsService;

  const bookingRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const serviceRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: getRepositoryToken(Booking), useValue: bookingRepository },
        { provide: getRepositoryToken(Service), useValue: serviceRepository },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('rejects bookings for missing or inactive services', async () => {
    serviceRepository.findOne.mockResolvedValue(null);

    await expect(
      service.create({
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        serviceId: '66f1fc75-05ce-47d9-9442-684d5d18778e',
        bookingDate: '2099-01-01',
        bookingTime: '10:00',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('rejects booking dates in the past', async () => {
    serviceRepository.findOne.mockResolvedValue({ id: 'service-id' });

    await expect(
      service.create({
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        serviceId: '66f1fc75-05ce-47d9-9442-684d5d18778e',
        bookingDate: '2020-01-01',
        bookingTime: '10:00',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('maps duplicate booking slots to conflict errors', async () => {
    serviceRepository.findOne.mockResolvedValue({ id: 'service-id' });
    bookingRepository.create.mockReturnValue({ id: 'booking-id' });
    bookingRepository.save.mockRejectedValue({ code: '23505' });

    await expect(
      service.create({
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        serviceId: '66f1fc75-05ce-47d9-9442-684d5d18778e',
        bookingDate: '2099-01-01',
        bookingTime: '10:00',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('prevents cancelled bookings from becoming completed', async () => {
    bookingRepository.findOne.mockResolvedValue({
      id: 'booking-id',
      status: BookingStatus.CANCELLED,
    });

    await expect(
      service.updateStatus('66f1fc75-05ce-47d9-9442-684d5d18778e', {
        status: BookingStatus.COMPLETED,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
