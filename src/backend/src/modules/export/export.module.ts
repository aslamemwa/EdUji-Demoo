import { Module } from '@nestjs/common';
import { ExportController } from './export.controller';
import { ExportExcelService } from './export-excel.service';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [ExportController],
  providers: [ExportExcelService],
  exports: [ExportExcelService],
})
export class ExportModule {}
