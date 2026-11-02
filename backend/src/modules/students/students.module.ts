import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { DatabaseModule } from '../../database/database.module';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { StudentAuthGuard } from './guards/student-auth.guard';

@Module({
  imports: [
    DatabaseModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '4h',
        },
      }),
    }),
  ],
  controllers: [StudentsController],
  providers: [StudentsService, StudentAuthGuard],
  exports: [StudentsService, StudentAuthGuard],
})
export class StudentsModule {}
