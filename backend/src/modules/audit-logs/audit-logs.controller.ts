import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuditLogsService } from './audit-logs.service';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { QueryAuditLogDto } from './dto/query-audit-log.dto';

@Controller('audit-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  @Roles('ADMIN')
  async getAuditLogs(@Query() query: QueryAuditLogDto) {
    const result = await this.auditLogsService.queryAuditLogs(query);
    return {
      success: true,
      data: result.data,
      meta: result.meta,
    };
  }

  @Post()
  @Roles('ADMIN')
  async createAuditLog(
    @Body() dto: CreateAuditLogDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    const ip =
      dto.ip_address ||
      (req.headers['x-forwarded-for'] as string) ||
      req.ip ||
      req.socket?.remoteAddress;

    const data = await this.auditLogsService.log(
      {
        ...dto,
        ip_address: typeof ip === 'string' ? ip.split(',')[0].trim() : undefined,
      },
      user?.id,
    );

    return {
      success: true,
      message: 'Audit log berhasil dicatat.',
      data,
    };
  }
}
