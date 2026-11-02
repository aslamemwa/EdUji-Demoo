import { IsIn, IsNotEmpty } from 'class-validator';

export class OverrideExamClassAccessDto {
  @IsNotEmpty()
  @IsIn(['FORCE_OPEN', 'LOCKED_CLOSED'])
  override_status: 'FORCE_OPEN' | 'LOCKED_CLOSED';
}
