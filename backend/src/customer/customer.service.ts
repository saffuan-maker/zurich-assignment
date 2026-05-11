import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async create(dto: CreateCustomerDto, role: string): Promise<Customer> {
    if (role !== 'admin') {
      throw new ForbiddenException('Only admins can create customers');
    }
    const customer = this.customerRepository.create(dto);
    return this.customerRepository.save(customer);
  }

  async findAll(): Promise<Customer[]> {
    return this.customerRepository.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Customer> {
    const customer = await this.customerRepository.findOneBy({ id });
    if (!customer) {
      throw new NotFoundException(`Customer #${id} not found`);
    }
    return customer;
  }

  async update(id: number, dto: UpdateCustomerDto, role: string): Promise<Customer> {
    if (role !== 'admin') {
      throw new ForbiddenException('Only admins can update customers');
    }
    const customer = await this.findOne(id);
    Object.assign(customer, dto);
    return this.customerRepository.save(customer);
  }

  async remove(id: number, role: string): Promise<void> {
    if (role !== 'admin') {
      throw new ForbiddenException('Only admins can delete customers');
    }
    const customer = await this.findOne(id);
    await this.customerRepository.remove(customer);
  }
}
