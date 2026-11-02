import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { ClassGroupsController } from './class-groups.controller';
import { MasterDataService } from './master-data.service';
import { SchoolProfileController } from './school-profile.controller';
import { SubjectsController } from './subjects.controller';
import { UsersAdminController } from './users-admin.controller';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [
    SchoolProfileController,
    ClassGroupsController,
    SubjectsController,
    UsersAdminController,
  ],
  providers: [MasterDataService],
  exports: [MasterDataService],
})
export class MasterDataModule {}
