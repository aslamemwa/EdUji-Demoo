import { IsDateString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class CreateExamClassAccessDto {
  @IsNotEmpty()
  @IsUUID()
  exam_id: string;

  @IsNotEmpty()
  @IsUUID()
  class_group_id: string;

  @IsOptional()
  @IsDateString()
  auto_open_at?: string;

  @IsOptional()
  @IsDateString()
  auto_close_at?: string;
}
