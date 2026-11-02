import { IsNotEmpty, IsUUID } from 'class-validator';

export class EvaluateAccessDto {
  @IsNotEmpty()
  @IsUUID()
  student_id: string;

  @IsNotEmpty()
  @IsUUID()
  exam_id: string;
}
