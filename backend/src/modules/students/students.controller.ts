import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { VerifyIdentityDto } from './dto/verify-identity.dto';
import { StudentsService } from './students.service';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post('verify-identity')
  @HttpCode(HttpStatus.OK)
  async verifyIdentity(@Body() dto: VerifyIdentityDto) {
    return this.studentsService.verifyIdentity(dto);
  }
}
