import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { AnswerItemDto } from './autosave-answers.dto';

export class SubmitAttemptDto {
  @IsOptional()
  @IsUUID('4', { message: 'device_session_id harus berupa format UUID v4 yang valid jika disediakan.' })
  device_session_id?: string;

  @IsOptional()
  @IsArray({ message: 'answers harus berupa array butir jawaban jika disediakan.' })
  @ValidateNested({ each: true })
  @Type(() => AnswerItemDto)
  answers?: AnswerItemDto[];
}
