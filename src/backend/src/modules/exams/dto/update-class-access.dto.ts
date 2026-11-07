import { IsDateString, IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateClassAccessDto {
  @IsOptional()
  @IsString()
  @IsIn(['NOT_OPEN', 'OPEN', 'ACCESS_CLOSED', 'COMPLETED'], {
    message: 'accessStatus harus salah satu dari: NOT_OPEN, OPEN, ACCESS_CLOSED, COMPLETED (D-39).',
  })
  accessStatus?: string;

  @IsOptional()
  @IsString()
  @IsIn(['NOT_OPEN', 'OPEN', 'ACCESS_CLOSED', 'COMPLETED'], {
    message: 'status harus salah satu dari: NOT_OPEN, OPEN, ACCESS_CLOSED, COMPLETED (D-39).',
  })
  status?: string;

  @IsOptional()
  @IsDateString({}, { message: 'autoOpenAt harus berupa string ISO Date.' })
  autoOpenAt?: string;

  @IsOptional()
  @IsDateString({}, { message: 'autoCloseAt harus berupa string ISO Date.' })
  autoCloseAt?: string;

  @IsOptional()
  @IsIn(['FORCE_OPEN', 'LOCKED_CLOSED', null], {
    message: 'manualOverrideStatus harus FORCE_OPEN, LOCKED_CLOSED, atau null.',
  })
  manualOverrideStatus?: 'FORCE_OPEN' | 'LOCKED_CLOSED' | null;

  @IsOptional()
  @IsIn(['FORCE_OPEN', 'LOCKED_CLOSED', null], {
    message: 'manualOverride harus FORCE_OPEN, LOCKED_CLOSED, atau null.',
  })
  manualOverride?: 'FORCE_OPEN' | 'LOCKED_CLOSED' | null;
}
