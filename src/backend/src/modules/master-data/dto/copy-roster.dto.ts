import { IsNotEmpty, IsUUID } from 'class-validator';

export class CopyRosterDto {
  @IsNotEmpty({ message: 'Rombel asal (sourceClassGroupId) wajib diisi.' })
  @IsUUID('all', { message: 'ID Rombel asal harus berupa format UUID yang valid.' })
  sourceClassGroupId!: string;

  @IsNotEmpty({ message: 'Rombel tujuan (targetClassGroupId) wajib diisi.' })
  @IsUUID('all', { message: 'ID Rombel tujuan harus berupa format UUID yang valid.' })
  targetClassGroupId!: string;
}
