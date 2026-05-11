import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CustomerService } from './customer.service';
import { Customer } from './customer.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

const mockCustomer: Customer = {
  id: 1,
  email: 'george.bluth@yahoo.com.my',
  firstName: 'George',
  lastName: 'Bluth',
  photo: 'https://reqres.in/img/faces/1-image.jpg',
  location: 'West Malaysia',
  productId: 4000,
  premiumPaid: 521.03,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

const mockRepository = {
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOneBy: jest.fn(),
  remove: jest.fn(),
};

describe('CustomerService', () => {
  let service: CustomerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerService,
        { provide: getRepositoryToken(Customer), useValue: mockRepository },
      ],
    }).compile();

    service = module.get<CustomerService>(CustomerService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    const dto = {
      email: 'george.bluth@yahoo.com.my',
      firstName: 'George',
      lastName: 'Bluth',
      location: 'West Malaysia',
      productId: 4000,
    };

    it('should create and return a customer when role is admin', async () => {
      mockRepository.create.mockReturnValue(mockCustomer);
      mockRepository.save.mockResolvedValue(mockCustomer);

      const result = await service.create(dto, 'admin');

      expect(mockRepository.create).toHaveBeenCalledWith(dto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockCustomer);
      expect(result).toEqual(mockCustomer);
    });

    it('should throw ForbiddenException when role is user', async () => {
      await expect(service.create(dto, 'user')).rejects.toThrow(ForbiddenException);
      expect(mockRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return an array of customers', async () => {
      mockRepository.find.mockResolvedValue([mockCustomer]);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledWith({ order: { id: 'ASC' } });
      expect(result).toEqual([mockCustomer]);
    });

    it('should return an empty array when no customers exist', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a customer by id', async () => {
      mockRepository.findOneBy.mockResolvedValue(mockCustomer);

      const result = await service.findOne(1);

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(result).toEqual(mockCustomer);
    });

    it('should throw NotFoundException when customer does not exist', async () => {
      mockRepository.findOneBy.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update and return the customer when role is admin', async () => {
      const updatedCustomer = { ...mockCustomer, firstName: 'Georg' };
      mockRepository.findOneBy.mockResolvedValue({ ...mockCustomer });
      mockRepository.save.mockResolvedValue(updatedCustomer);

      const result = await service.update(1, { firstName: 'Georg' }, 'admin');

      expect(result.firstName).toBe('Georg');
    });

    it('should throw ForbiddenException when role is user', async () => {
      await expect(service.update(1, { firstName: 'Georg' }, 'user')).rejects.toThrow(
        ForbiddenException,
      );
      expect(mockRepository.findOneBy).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when customer does not exist (admin)', async () => {
      mockRepository.findOneBy.mockResolvedValue(null);

      await expect(service.update(999, { firstName: 'X' }, 'admin')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should remove a customer when role is admin', async () => {
      mockRepository.findOneBy.mockResolvedValue(mockCustomer);
      mockRepository.remove.mockResolvedValue(undefined);

      await expect(service.remove(1, 'admin')).resolves.toBeUndefined();
      expect(mockRepository.remove).toHaveBeenCalledWith(mockCustomer);
    });

    it('should throw ForbiddenException when role is user', async () => {
      await expect(service.remove(1, 'user')).rejects.toThrow(ForbiddenException);
      expect(mockRepository.findOneBy).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when customer does not exist (admin)', async () => {
      mockRepository.findOneBy.mockResolvedValue(null);

      await expect(service.remove(999, 'admin')).rejects.toThrow(NotFoundException);
    });
  });
});
