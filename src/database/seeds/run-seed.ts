import dataSource from '../data-source';
import { Service } from '../../services/entities/service.entity';

async function seed() {
  await dataSource.initialize();
  const servicesRepository = dataSource.getRepository(Service);

  const defaults = [
    {
      title: 'General Consultation',
      description: 'A standard consultation session for new customers.',
      duration: 60,
      price: '49.99',
      isActive: true,
    },
    {
      title: 'Premium Support Session',
      description: 'A longer session for complex service needs.',
      duration: 90,
      price: '89.99',
      isActive: true,
    },
  ];

  for (const item of defaults) {
    const exists = await servicesRepository.findOne({ where: { title: item.title } });
    if (!exists) {
      await servicesRepository.save(servicesRepository.create(item));
    }
  }

  await dataSource.destroy();
}

void seed();
