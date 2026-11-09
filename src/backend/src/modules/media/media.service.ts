import {
  Injectable,
  BadRequestException,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import { DatabaseService } from '../../database/database.service';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB (D-72)
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);
  private readonly uploadDir = path.resolve(process.cwd(), 'uploads', 'media');

  constructor(private readonly databaseService: DatabaseService) {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  /**
   * Memproses, mengompresi, dan menyimpan media gambar ilustrasi soal atau opsi jawaban (D-72)
   */
  async processAndSaveImage(
    file: Express.Multer.File,
    actorId: string,
    ip: string,
    targetType: 'stem' | 'option' = 'stem',
  ) {
    if (!file) {
      throw new BadRequestException('Berkas gambar wajib diunggah.');
    }

    // 1. Validasi Batas Ukuran 5 MB (D-72)
    if (file.size > MAX_FILE_SIZE) {
      throw new HttpException(
        'Ukuran berkas melebihi batas 5 MB (Baseline D-72). Silakan gunakan gambar yang lebih kecil.',
        HttpStatus.PAYLOAD_TOO_LARGE,
      );
    }

    // 2. Validasi Whitelist Format MIME
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        `Format berkas '${file.mimetype}' tidak diizinkan. Hanya format JPEG, PNG, dan WebP yang sah (D-72).`,
      );
    }

    // 3. Kompresi & Konversi Otomatis ke WebP (< 80 KB untuk soal, < 35 KB untuk opsi) menggunakan Sharp
    const isOption = targetType === 'option';
    const initialWidth = isOption ? 600 : 1200;
    const maxTargetBytes = isOption ? 35 * 1024 : 80 * 1024;

    let quality = 80;
    let compressedBuffer = await sharp(file.buffer)
      .resize({ width: initialWidth, withoutEnlargement: true })
      .webp({ quality })
      .toBuffer();

    // Jika masih melebihi ambang batas, lakukan optimasi sekunder
    if (compressedBuffer.length > maxTargetBytes) {
      quality = isOption ? 70 : 65;
      const fallbackWidth = isOption ? 500 : 1000;
      compressedBuffer = await sharp(file.buffer)
        .resize({ width: fallbackWidth, withoutEnlargement: true })
        .webp({ quality })
        .toBuffer();
    }

    // 4. Sanitasi Nama Berkas dengan UUID acak untuk keamanan
    const fileId = randomUUID();
    const filename = `${fileId}.webp`;
    const targetFilePath = path.join(this.uploadDir, filename);
    await fs.promises.writeFile(targetFilePath, compressedBuffer);

    const relativeUrl = `/uploads/media/${filename}`;

    // 5. Catat Jejak Audit Forensik Media (D-59)
    try {
      await this.databaseService.query(
        `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, payload_after, ip_address)
         VALUES ($1, 'MEDIA_UPLOADED', 'media', $2, $3, $4)`,
        [
          actorId,
          fileId,
          JSON.stringify({
            originalName: file.originalname,
            filename,
            sizeBytes: compressedBuffer.length,
            mimeType: 'image/webp',
            url: relativeUrl,
          }),
          ip || '127.0.0.1',
        ],
      );
    } catch (err: any) {
      this.logger.error(`Gagal mencatat audit log unggah media: ${err.message}`);
    }

    return {
      url: relativeUrl,
      filename,
      originalName: file.originalname,
      sizeBytes: compressedBuffer.length,
      mimeType: 'image/webp',
    };
  }
}
