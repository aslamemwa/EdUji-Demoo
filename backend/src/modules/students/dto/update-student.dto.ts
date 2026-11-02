import { IsBoolean, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class UpdateStudentDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  full_name?: string;

  @IsOptional()
  @IsUUID()
  class_group_id?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}
