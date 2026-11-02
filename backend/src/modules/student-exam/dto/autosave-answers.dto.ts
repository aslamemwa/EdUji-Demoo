import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class AnswerItemDto {
  @IsUUID('4', { message: 'question_id harus berupa format UUID v4 yang valid.' })
  @IsNotEmpty({ message: 'question_id wajib diisi.' })
  question_id: string;

  @IsOptional()
  @IsString({ message: 'answer_value harus berupa string jika disediakan.' })
  answer_value?: string;

  @IsInt({ message: 'base_revision harus berupa bilangan bulat.' })
  @Min(0, { message: 'base_revision minimal 0.' })
  base_revision: number;

  @IsOptional()
  @IsInt({ message: 'local_mutation_seq harus berupa bilangan bulat.' })
  local_mutation_seq?: number;

  @IsOptional()
  @IsDateString({}, { message: 'client_recorded_at harus berupa format tanggal ISO 8601 yang valid.' })
  client_recorded_at?: string;
}

export class AutosaveAnswersDto {
  @IsUUID('4', { message: 'device_session_id harus berupa format UUID v4 yang valid.' })
  @IsNotEmpty({ message: 'device_session_id wajib diisi.' })
  device_session_id: string;

  @IsArray({ message: 'answers harus berupa array butir jawaban.' })
  @ValidateNested({ each: true })
  @Type(() => AnswerItemDto)
  answers: AnswerItemDto[];
}
