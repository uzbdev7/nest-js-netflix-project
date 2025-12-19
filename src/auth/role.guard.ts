// roles.guard.ts (yaxshilangan versiya)
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest();
    const token = request.cookies['auth_token']; 

    if (!token) {
      throw new UnauthorizedException('Access token topilmadi');
    }

    let payload: any;
    try {
      payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET as string);
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (!requiredRoles || requiredRoles.length === 0) {
      request.user = payload;
      return true;
    }

    if (!requiredRoles.includes(payload.role)) {
      throw new ForbiddenException('Bu amalni bajarish uchun sizda ruxsat mavjud emas.');
    }

    request.user = payload;
    return true;
  }
}