import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateExamDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsBoolean()
  is_archived?: boolean;
}
