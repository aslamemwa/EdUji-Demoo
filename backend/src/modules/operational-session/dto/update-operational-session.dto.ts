import { IsBoolean, IsOptional, IsString, Matches } from 'class-validator';

export class UpdateOperationalSessionDto {
  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, {
    message: 'lock_time harus berformat HH:mm:ss atau HH:mm',
  })
  lock_time?: string;

  @IsOptional()
  @IsBoolean()
  is_manually_closed?: boolean;
}
