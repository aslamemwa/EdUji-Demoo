import { IsDateString, IsIn, IsOptional } from 'class-validator';

export class UpdateExamClassAccessDto {
  @IsOptional()
  @IsIn(['NOT_OPEN', 'OPEN', 'ACCESS_CLOSED', 'COMPLETED'])
  access_status?: 'NOT_OPEN' | 'OPEN' | 'ACCESS_CLOSED' | 'COMPLETED';

  @IsOptional()
  @IsDateString()
  auto_open_at?: string;

  @IsOptional()
  @IsDateString()
  auto_close_at?: string;
}
