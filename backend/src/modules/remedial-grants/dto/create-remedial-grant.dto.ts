import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateRemedialGrantDto {
  @IsNotEmpty()
  @IsUUID()
  student_id: string;

  @IsNotEmpty()
  @IsUUID()
  exam_id: string;

  @IsNotEmpty()
  @IsIn(['END_OF_SCHOOL_DAY', 'CUSTOM_DATETIME'])
  expiry_mode: 'END_OF_SCHOOL_DAY' | 'CUSTOM_DATETIME';

  @IsOptional()
  @IsDateString()
  valid_until?: string;

  @IsOptional()
  @IsBoolean()
  allows_outside_operational_hours?: boolean;

  @IsOptional()
  @IsString()
  note?: string;
}
