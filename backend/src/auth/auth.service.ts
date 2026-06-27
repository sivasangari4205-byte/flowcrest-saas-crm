import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { OrganizationService } from '../organization/organization.service';
import { LoginDto } from './dto/login.dto';
import { RegisterOrgDto } from './dto/register-org.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private orgService: OrganizationService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterOrgDto) {
    const org = await this.orgService.create(dto.orgName, dto.subdomain);
    const user = await this.usersService.create(
      { name: dto.ownerName, email: dto.ownerEmail, password: dto.ownerPassword, role: Role.OWNER, phone: dto.phone },
      org.id,
    );
    const token = this.jwtService.sign({
      sub: user.id, email: user.email, role: user.role, organizationId: org.id, name: user.name,
    });
    return {
      accessToken: token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, profilePicture: user.profilePicture, organizationId: org.id },
      organization: { id: org.id, name: org.name, subdomain: org.subdomain, planStatus: org.planStatus },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Invalid email or password');
    if (!user.isActive) throw new UnauthorizedException('Your account has been deactivated. Contact an admin.');

    const passwordValid = await bcrypt.compare(dto.password, user.password);
    if (!passwordValid) throw new UnauthorizedException('Invalid email or password');

    // Super admin doesn't need role check from login form
    if (user.role !== Role.SUPER_ADMIN && user.role !== dto.role) {
      throw new UnauthorizedException(
        `This account is registered as "${user.role}", not "${dto.role}". Please select the correct role.`,
      );
    }

    const token = this.jwtService.sign({
      sub: user.id, email: user.email, role: user.role,
      organizationId: user.organizationId || null, name: user.name,
    });

    return {
      accessToken: token,
      user: {
        id: user.id, name: user.name, email: user.email, role: user.role,
        phone: user.phone, profilePicture: user.profilePicture,
        organizationId: user.organizationId,
      },
    };
  }
}
