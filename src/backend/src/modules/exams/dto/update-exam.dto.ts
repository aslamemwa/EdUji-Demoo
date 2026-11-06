import {
  IsArray,
  IsBoolean,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ExamSettingsDto } from './create-exam.dto';

export class UpdateExamDto {
  @IsOptional()
  @IsString({ message: 'Judul paket ujian harus berupa teks.' })
  title?: string;

  @IsOptional()
  @IsString()
  subjectId?: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  lateToleranceMinutes?: number;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ExamSettingsDto)
  settings?: ExamSettingsDto;

  @IsOptional()
  @IsArray()
  classes?: string[];

  @IsOptional()
  @IsBoolean()
  isArchived?: boolean;

  @IsOptional()
  @IsBoolean()
  archived?: boolean;
}
