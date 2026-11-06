import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { QuestionsModule } from '../questions/questions.module';
import { ExamsController } from './exams.controller';
import { ExamsService } from './exams.service';
import { ScoringEngineService } from './scoring-engine.service';

@Module({
  imports: [DatabaseModule, AuthModule, QuestionsModule],
  controllers: [ExamsController],
  providers: [ExamsService, ScoringEngineService],
  exports: [ExamsService, ScoringEngineService],
})
export class ExamsModule {}
