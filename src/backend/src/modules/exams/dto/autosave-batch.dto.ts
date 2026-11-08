import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Pola UUID generik (8-4-4-4-12 heksadesimal) tanpa membatasi nibble versi,
 * agar kompatibel dengan UUID data seed maupun UUID v4 perangkat Android.
 */
export const GENERIC_UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Satu butir jawaban parsial pada paket autosave batch Android (Dokumen 09, API_DESIGN.md §3.3).
 * Nama properti snake_case mengikuti kontrak `AutosaveItemDto` pada klien Android.
 */
export class AutosaveAnswerItemDto {
  @IsNotEmpty({ message: 'question_id wajib disertakan.' })
  @IsString()
  @Matches(GENERIC_UUID_PATTERN, { message: 'question_id harus berupa UUID butir soal yang sah.' })
  question_id!: string;

  @IsOptional()
  @IsString()
  @MaxLength(20000, { message: 'answer_value terlalu panjang (maksimal 20.000 karakter).' })
  answer_value?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  base_revision?: number = 0;

  @IsOptional()
  @IsInt()
  @Min(0)
  local_mutation_seq?: number = 0;

  @IsOptional()
  @IsString()
  client_recorded_at?: string;
}

/**
 * Paket autosave batch jawaban siswa dari Room SQLite Android ke PostgreSQL sekolah
 * (ST7-04, SECURITY_OFFLINE_DESIGN.md §3.3, Baseline D-13 / D-43).
 */
export class AutosaveBatchDto {
  @IsNotEmpty({ message: 'device_session_id wajib disertakan.' })
  @IsString()
  @Matches(GENERIC_UUID_PATTERN, { message: 'device_session_id harus berupa UUID sesi perangkat.' })
  device_session_id!: string;

  @IsNotEmpty({ message: 'student_id wajib disertakan.' })
  @IsString()
  student_id!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  attempt_number?: number = 1;

  @IsArray({ message: 'answers harus berupa array butir jawaban.' })
  @ArrayMinSize(1, { message: 'answers minimal berisi 1 butir jawaban.' })
  @ArrayMaxSize(100, { message: 'answers maksimal berisi 100 butir jawaban per batch.' })
  @ValidateNested({ each: true })
  @Type(() => AutosaveAnswerItemDto)
  answers!: AutosaveAnswerItemDto[];
}
