import { ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { AddExamQuestionDto } from './add-exam-question.dto';

export class BatchAddExamQuestionsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => AddExamQuestionDto)
  questions: AddExamQuestionDto[];
}
