import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UpdateOperationalSessionDto } from './dto/update-operational-session.dto';
import { OperationalSessionService } from './operational-session.service';

@Controller('operational-session')
export class OperationalSessionController {
  constructor(private readonly sessionService: OperationalSessionService) {}

  @Get()
  async getSession() {
    const data = await this.sessionService.getSession();
    return {
      success: true,
      data,
    };
  }

  @Patch()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async updateSession(
    @Body() dto: UpdateOperationalSessionDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const data = await this.sessionService.updateSession(dto, user.id);
    return {
      success: true,
      data,
      message: 'Sesi operasional sekolah berhasil diperbarui.',
    };
  }
}
