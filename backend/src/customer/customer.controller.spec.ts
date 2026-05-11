import { Test, TestingModule } from '@nestjs/testing';
import { CustomerController } from './customer.controller';
import { CustomerService } from './customer.service';
import { Customer } from './customer.entity';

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

const mockService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('CustomerController', () => {
  let controller: CustomerController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomerController],
      providers: [{ provide: CustomerService, useValue: mockService }],
    }).compile();

    controller = module.get<CustomerController>(CustomerController);
    jest.clearAllMocks();
  });

  const adminReq = { userRole: 'admin' } as any;
  const userReq = { userRole: 'user' } as any;

  describe('create', () => {
    it('should call service.create and return the new customer', async () => {
      mockService.create.mockResolvedValue(mockCustomer);

      const dto = {
        email: 'george.bluth@yahoo.com.my',
        firstName: 'George',
        lastName: 'Bluth',
        location: 'West Malaysia',
        productId: 4000,
      };
      const result = await controller.create(dto, adminReq);

      expect(mockService.create).toHaveBeenCalledWith(dto, 'admin');
      expect(result).toEqual(mockCustomer);
    });
  });

  describe('findAll', () => {
    it('should return an array of customers', async () => {
      mockService.findAll.mockResolvedValue([mockCustomer]);

      const result = await controller.findAll();

      expect(mockService.findAll).toHaveBeenCalled();
      expect(result).toEqual([mockCustomer]);
    });
  });

  describe('findOne', () => {
    it('should return a single customer by id', async () => {
      mockService.findOne.mockResolvedValue(mockCustomer);

      const result = await controller.findOne(1);

      expect(mockService.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockCustomer);
    });
  });

  describe('update', () => {
    it('should call service.update with correct args and return updated customer', async () => {
      const updated = { ...mockCustomer, firstName: 'George Updated' };
      mockService.update.mockResolvedValue(updated);

      const result = await controller.update(1, { firstName: 'George Updated' }, adminReq);

      expect(mockService.update).toHaveBeenCalledWith(1, { firstName: 'George Updated' }, 'admin');
      expect(result).toEqual(updated);
    });

    it('should pass user role through to service', async () => {
      mockService.update.mockResolvedValue(mockCustomer);

      await controller.update(1, {}, userReq);

      expect(mockService.update).toHaveBeenCalledWith(1, {}, 'user');
    });
  });

  describe('remove', () => {
    it('should call service.remove with id and role', async () => {
      mockService.remove.mockResolvedValue(undefined);

      await controller.remove(1, adminReq);

      expect(mockService.remove).toHaveBeenCalledWith(1, 'admin');
    });
  });
});
