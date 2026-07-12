import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { Service } from './entities/service.entity';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private readonly servicesRepository: Repository<Service>,
  ) {}

  create(dto: CreateServiceDto) {
    const service = this.servicesRepository.create({
      ...dto,
      price: dto.price.toFixed(2),
    });
    return this.servicesRepository.save(service);
  }

  findAll(includeInactive = false) {
    const where = includeInactive ? { deletedAt: IsNull() } : { isActive: true };
    return this.servicesRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const service = await this.servicesRepository.findOne({ where: { id } });
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    return service;
  }

  async update(id: string, dto: UpdateServiceDto) {
    const service = await this.findOne(id);
    const next = {
      ...dto,
      price: dto.price === undefined ? service.price : dto.price.toFixed(2),
    };
    Object.assign(service, next);
    return this.servicesRepository.save(service);
  }

  async remove(id: string) {
    const service = await this.findOne(id);
    await this.servicesRepository.softRemove(service);
    return { message: 'Service deleted successfully' };
  }
}
