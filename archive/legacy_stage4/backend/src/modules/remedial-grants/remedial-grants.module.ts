import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { RemedialGrantsController } from './remedial-grants.controller';
import { RemedialGrantsService } from './remedial-grants.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [RemedialGrantsController],
  providers: [RemedialGrantsService],
  exports: [RemedialGrantsService],
})
export class RemedialGrantsModule {}
