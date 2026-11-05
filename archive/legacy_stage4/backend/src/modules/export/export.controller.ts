import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { ExportService } from './export.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('export')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'TEACHER')
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Get('exams/:examId/grades')
  async exportGradesExcel(
    @Param('examId', ParseUUIDPipe) examId: string,
    @Query('class_group_id') classGroupId: string,
    @Res() res: Response,
  ) {
    const { buffer, filename } = await this.exportService.generateGradesExcel(
      examId,
      classGroupId,
    );

    res.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });

    res.end(buffer);
  }
}
