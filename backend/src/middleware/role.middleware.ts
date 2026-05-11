import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

const VALID_ROLES = ['admin', 'user'];

@Injectable()
export class RoleMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const role = req.headers['x-user-role'] as string;

    if (!role || !VALID_ROLES.includes(role.toLowerCase())) {
      throw new UnauthorizedException(
        'Missing or invalid x-user-role header. Accepted values: admin, user',
      );
    }

    (req as any).userRole = role.toLowerCase();
    next();
  }
}
