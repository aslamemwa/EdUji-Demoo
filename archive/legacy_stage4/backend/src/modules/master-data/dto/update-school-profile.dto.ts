import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateSchoolProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  school_name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  timezone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  logo_path?: string;
}
