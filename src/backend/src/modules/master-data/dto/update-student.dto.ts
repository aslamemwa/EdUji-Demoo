import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateStudentDto {
  @IsOptional()
  @IsString({ message: 'ID atau nama rombel harus berupa teks.' })
  classGroupId?: string;

  @IsOptional()
  @IsString({ message: 'studentId harus berupa teks.' })
  studentId?: string;

  @IsOptional()
  @IsString({ message: 'Nama lengkap harus berupa teks.' })
  fullName?: string;

  @IsOptional()
  @IsBoolean({ message: 'Status keaktifan harus berupa boolean.' })
  isActive?: boolean;
}
