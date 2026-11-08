import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class ReportSecurityEventDto {
  @IsOptional()
  @IsString()
  eventId?: string;

  @IsNotEmpty({ message: 'studentId wajib disertakan.' })
  @IsString()
  studentId!: string;

  @IsOptional()
  @IsNumber()
  attemptNumber?: number = 1;

  @IsNotEmpty({ message: 'eventType wajib disertakan.' })
  @IsString()
  @IsIn(
    [
      'APP_SWITCHED',
      'APP_SWITCH_DETECTED',
      'MULTI_WINDOW_DETECTED',
      'KIOSK_UNPINNED',
      'EXAM_EXIT_CONFIRMED',
    ],
    {
      message:
        'eventType tidak sah. Pilihan: APP_SWITCHED, APP_SWITCH_DETECTED, MULTI_WINDOW_DETECTED, KIOSK_UNPINNED, EXAM_EXIT_CONFIRMED.',
    },
  )
  eventType!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  detail?: string;

  @IsOptional()
  @IsString()
  occurredAt?: string;
}
