import { ArrayMinSize, IsArray, IsNotEmpty, IsString, IsUUID, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class StudentItemDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  student_id: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  full_name: string;
}

export class BulkCreateStudentDto {
  @IsNotEmpty()
  @IsUUID()
  class_group_id: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => StudentItemDto)
  students: StudentItemDto[];
}
