import { IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateStudentDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  student_id: string;

  @IsNotEmpty()
  @IsUUID()
  class_group_id: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  full_name: string;
}
