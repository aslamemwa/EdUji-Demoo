import {
  Controller,
  Get,
  Param,
  Query,
  Res,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ExportExcelService } from './export-excel.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExportController {
  constructor(private readonly exportExcelService: ExportExcelService) {}

  /**
   * Endpoint Kanonis Resmi: Unduh Rekapitulasi Nilai Excel SDIT Al-Farih (D-65)
   * Rujukan: Dokumen 11 Baris 172 (/export/excel/summary/:examId)
   */
  @Get('export/excel/summary/:examId')
  @Roles('TEACHER', 'ADMIN')
  async exportExamSummaryExcel(
    @Param('examId') examId: string,
    @Query('classGroupId') classGroupId: string,
    @Query('className') className: string,
    @Query('class') cls: string,
    @Res() res: Response,
  ) {
    const result = await this.exportExcelService.generateExamSummaryExcel(examId, {
      classGroupId,
      className: className || cls,
    });

    res.status(HttpStatus.OK);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(result.filename)}"`,
    );
    res.setHeader('Content-Length', result.buffer.length);
    res.end(result.buffer);
  }

  /**
   * Endpoint Alias Kompatibilitas REST untuk Guru & Admin
   * Rujukan: BUKU PANDUAN ST5-05 (/exams/:id/export)
   */
  @Get('exams/:id/export')
  @Roles('TEACHER', 'ADMIN')
  async exportExamAlias(
    @Param('id') id: string,
    @Query('classGroupId') classGroupId: string,
    @Query('className') className: string,
    @Query('class') cls: string,
    @Res() res: Response,
  ) {
    return this.exportExamSummaryExcel(id, classGroupId, className, cls, res);
  }
}
