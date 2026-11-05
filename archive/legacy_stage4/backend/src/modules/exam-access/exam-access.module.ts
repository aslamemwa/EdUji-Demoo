import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { ExamAccessController } from './exam-access.controller';
import { ExamAccessService } from './exam-access.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [ExamAccessController],
  providers: [ExamAccessService],
  exports: [ExamAccessService],
})
export class ExamAccessModule {}
