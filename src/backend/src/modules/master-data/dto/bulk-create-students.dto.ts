import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { CreateStudentDto } from './create-student.dto';

export class BulkCreateStudentsDto {
  @IsArray({ message: 'Daftar siswa harus berupa array.' })
  @ArrayMinSize(1, { message: 'Minimal 1 siswa untuk impor data.' })
  @ValidateNested({ each: true })
  @Type(() => CreateStudentDto)
  students!: CreateStudentDto[];
}
