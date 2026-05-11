import { Test, TestingModule } from '@nestjs/testing';
import { RoleMiddleware } from './role.middleware';
import { UnauthorizedException } from '@nestjs/common';

describe('RoleMiddleware', () => {
  let middleware: RoleMiddleware;
  const nextFn = jest.fn();

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RoleMiddleware],
    }).compile();

    middleware = module.get<RoleMiddleware>(RoleMiddleware);
    jest.clearAllMocks();
  });

  it('should allow request and set userRole for "admin"', () => {
    const req: any = { headers: { 'x-user-role': 'admin' } };
    middleware.use(req, {} as any, nextFn);

    expect(nextFn).toHaveBeenCalled();
    expect(req.userRole).toBe('admin');
  });

  it('should allow request and set userRole for "user"', () => {
    const req: any = { headers: { 'x-user-role': 'user' } };
    middleware.use(req, {} as any, nextFn);

    expect(nextFn).toHaveBeenCalled();
    expect(req.userRole).toBe('user');
  });

  it('should normalise role to lowercase', () => {
    const req: any = { headers: { 'x-user-role': 'ADMIN' } };
    middleware.use(req, {} as any, nextFn);

    expect(req.userRole).toBe('admin');
    expect(nextFn).toHaveBeenCalled();
  });

  it('should throw UnauthorizedException when x-user-role header is missing', () => {
    const req: any = { headers: {} };
    expect(() => middleware.use(req, {} as any, nextFn)).toThrow(UnauthorizedException);
    expect(nextFn).not.toHaveBeenCalled();
  });

  it('should throw UnauthorizedException for an invalid role value', () => {
    const req: any = { headers: { 'x-user-role': 'superadmin' } };
    expect(() => middleware.use(req, {} as any, nextFn)).toThrow(UnauthorizedException);
    expect(nextFn).not.toHaveBeenCalled();
  });
});
