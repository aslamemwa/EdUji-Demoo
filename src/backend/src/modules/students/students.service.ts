import {
  Injectable,
  UnauthorizedException,
  HttpException,
  HttpStatus,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../../database/database.service';
import { VerifyIdentityDto } from './dto/verify-identity.dto';

interface RateLimitBucket {
  timestamps: number[];
}

@Injectable()
export class StudentsService {
  private readonly logger = new Logger(StudentsService.name);

  // In-memory sliding window rate limiter untuk verifikasi identitas (D-73)
  private readonly rateLimits = new Map<string, RateLimitBucket>();

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Mengambil daftar seluruh rombel aktif untuk Android (M01)
   */
  async getClasses() {
    const res = await this.databaseService.query(
      `SELECT id, name, grade_level AS "gradeLevel" 
       FROM class_groups 
       ORDER BY grade_level ASC, name ASC`,
    );
    return res.rows;
  }

  /**
   * Mengambil daftar nama lengkap siswa aktif per rombel untuk Android Roster (M01)
   */
  async getRoster(classGroupId: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(classGroupId);
    const classCheck = await this.databaseService.query(
      isUuid
        ? 'SELECT id, name FROM class_groups WHERE id = $1'
        : 'SELECT id, name FROM class_groups WHERE LOWER(name) = LOWER($1)',
      [classGroupId],
    );

    if (classCheck.rows.length === 0) {
      throw new NotFoundException('Rombongan belajar tidak ditemukan.');
    }

    const resolvedId = classCheck.rows[0].id;
    const resolvedName = classCheck.rows[0].name;

    const res = await this.databaseService.query(
      `SELECT id, student_id AS "studentId", full_name AS name
       FROM students 
       WHERE class_group_id = $1 AND is_active = TRUE
       ORDER BY full_name ASC`,
      [resolvedId],
    );

    return {
      classGroupId: resolvedId,
      className: resolvedName,
      totalStudents: res.rows.length,
      roster: res.rows,
    };
  }

  /**
   * Verifikasi Identitas Siswa 3-Variabel (D-58) + Rate Limiting 5x/60s (D-73)
   */
  async verifyIdentity(dto: VerifyIdentityDto, clientIp: string) {
    const { classGroupId, studentId, fullName } = dto;

    // 1. Cek Rate Limiting (5x dalam 60 detik per IP)
    this.checkRateLimit(clientIp);

    // Resolve classGroupId jika dikirimkan dalam format nama rombel (mis. '4A')
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(classGroupId);
    const classCheck = await this.databaseService.query(
      isUuid
        ? 'SELECT id, name FROM class_groups WHERE id = $1'
        : 'SELECT id, name FROM class_groups WHERE LOWER(name) = LOWER($1)',
      [classGroupId],
    );

    if (classCheck.rows.length === 0) {
      this.logger.warn(`Verifikasi gagal: Rombel '${classGroupId}' tidak ditemukan`);
      throw new UnauthorizedException('Identitas siswa tidak ditemukan atau data yang dimasukkan tidak cocok.');
    }

    const resolvedClassGroupId = classCheck.rows[0].id;

    // 2. Pencocokan Tuple 3-Variabel: (class_group_id, student_id, full_name)
    const cleanStudentId = studentId.trim();
    const cleanName = fullName.trim().toLowerCase();

    const res = await this.databaseService.query(
      `SELECT 
         s.id, 
         s.student_id, 
         s.full_name, 
         s.class_group_id, 
         c.name AS class_name
       FROM students s
       JOIN class_groups c ON c.id = s.class_group_id
       WHERE s.class_group_id = $1 
         AND s.student_id = $2 
         AND LOWER(TRIM(s.full_name)) = $3
         AND s.is_active = TRUE`,
      [resolvedClassGroupId, cleanStudentId, cleanName],
    );

    if (res.rows.length === 0) {
      this.logger.warn(`Verifikasi gagal: Tuple (${classGroupId}, ${cleanStudentId}, ${cleanName}) tidak cocok dari IP ${clientIp}`);
      throw new UnauthorizedException('Identitas siswa tidak ditemukan atau data yang dimasukkan tidak cocok.');
    }

    const student = res.rows[0];

    // 3. Terbitkan Student Session Token untuk aplikasi Android CBT Kiosk
    const payload = {
      sub: student.id,
      studentId: student.student_id,
      fullName: student.full_name,
      classGroupId: student.class_group_id,
      className: student.class_name,
      role: 'STUDENT',
    };

    const sessionToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>(
        'JWT_ACCESS_SECRET',
        'eduji_secret_access_token_min_64_chars_security_sdit_al_farih_production_key_xyz',
      ),
      expiresIn: '8h', // Sesi aktif siswa selama jam sekolah
    });

    this.logger.log(`Siswa '${student.full_name}' (${student.student_id}) rombel ${student.class_name} terverifikasi dari IP ${clientIp}.`);

    return {
      message: 'Identitas siswa berhasil diverifikasi.',
      sessionToken,
      student: {
        id: student.id,
        studentId: student.student_id,
        fullName: student.full_name,
        classGroupId: student.class_group_id,
        className: student.class_name,
      },
    };
  }

  private checkRateLimit(ip: string) {
    const now = Date.now();
    const windowMs = 60 * 1000; // 60 detik
    const maxAttempts = 5;

    let bucket = this.rateLimits.get(ip);
    if (!bucket) {
      bucket = { timestamps: [] };
      this.rateLimits.set(ip, bucket);
    }

    // Bersihkan timestamp yang sudah lewat 60 detik
    bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

    if (bucket.timestamps.length >= maxAttempts) {
      this.logger.warn(`Rate Limit Exceeded: IP ${ip} mencoba verifikasi > 5x dalam 60s.`);
      throw new HttpException(
        {
          error: 'TOO_MANY_ATTEMPTS',
          message: 'Batas percobaan verifikasi terlampaui (maksimal 5 kali per 60 detik). Silakan tunggu sebentar.',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    bucket.timestamps.push(now);
  }
}
