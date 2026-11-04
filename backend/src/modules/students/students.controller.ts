import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { VerifyIdentityDto } from './dto/verify-identity.dto';
import { StudentsService } from './students.service';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get('classes')
  async getClasses() {
    const data = await this.studentsService.getPublicClasses();
    return {
      success: true,
      data,
    };
  }

  @Get('roster')
  async getRoster(
    @Query('class_group_id', ParseUUIDPipe) classGroupId: string,
  ) {
    const data = await this.studentsService.getPublicRoster(classGroupId);
    return {
      success: true,
      data,
    };
  }

  @Post('verify-identity')
  @HttpCode(HttpStatus.OK)
  async verifyIdentity(@Body() dto: VerifyIdentityDto) {
    return this.studentsService.verifyIdentity(dto);
  }
}
