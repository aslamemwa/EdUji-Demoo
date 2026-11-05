import { IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateExamDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  title: string;

  @IsNotEmpty()
  @IsUUID()
  subject_id: string;
}
