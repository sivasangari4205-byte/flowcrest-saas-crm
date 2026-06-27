import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';
import { Role } from '../../common/enums/role.enum';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private config: ConfigService, private usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_SECRET') || 'flowcrest-super-secret-change-me',
    });
  }

  async validate(payload: { sub: string; email: string; role: string; organizationId: string; name: string }) {
    const user = await this.usersService.findOne(payload.sub);
    if (!user || !user.isActive) throw new UnauthorizedException('Account not found or deactivated');
    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      name: user.name,
      organizationId: payload.role === Role.SUPER_ADMIN ? null : payload.organizationId,
      isSuperAdmin: payload.role === Role.SUPER_ADMIN,
    };
  }
}
