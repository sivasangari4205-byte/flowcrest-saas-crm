import { Controller, Post, Body } from '@nestjs/common';
import { EmailService } from './email.service';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('email')
export class EmailController {
  constructor(private emailService: EmailService) {}

  @Roles(Role.ADMIN, Role.OWNER)
  @Post('send')
  send(
    @Body('to') to: string,
    @Body('subject') subject: string,
    @Body('body') body: string,
  ) {
    return this.emailService.sendCustom(to, subject, body);
  }

  @Roles(Role.ADMIN, Role.OWNER)
  @Post('test')
  test(@CurrentUser('email') email: string, @CurrentUser('name') name: string) {
    return this.emailService.sendWelcome(email, name, 'Flowcrest CRM');
  }
}
