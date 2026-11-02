import { Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { SchedulerService } from './scheduler.service';

@Controller('scheduler')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SchedulerController {
  constructor(private readonly schedulerService: SchedulerService) {}

  @Post('run-evaluations')
  @Roles('ADMIN')
  @HttpCode(HttpStatus.OK)
  async runEvaluations() {
    const data = await this.schedulerService.runAllEvaluations();
    return {
      success: true,
      message: 'Evaluasi terjadwal berhasil dieksekusi.',
      data,
    };
  }
}
