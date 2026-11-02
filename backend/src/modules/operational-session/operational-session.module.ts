import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { OperationalSessionController } from './operational-session.controller';
import { OperationalSessionService } from './operational-session.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [OperationalSessionController],
  providers: [OperationalSessionService],
  exports: [OperationalSessionService],
})
export class OperationalSessionModule {}
