import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import * as fs from 'fs';
import * as path from 'path';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { DatabaseService } from '../src/database/database.service';

describe('Media Upload & Question Attachment End-to-End Integration (D-18, D-37, D-50, D-72)', () => {
  let app: INestApplication;
  let db: DatabaseService;
  let teacherToken: string;
  let adminToken: string;
  let subjectId: string;

  const uploadedFilesToCleanup: string[] = [];
  const createdQuestionIds: string[] = [];
  const uploadsDir = path.join(process.cwd(), 'uploads', 'questions');

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    db = app.get(DatabaseService);

    // 1. Login Teacher (Guru)
    const teacherLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'guru', password: 'GuruEduJi2026!' })
      .expect(200);
    teacherToken = teacherLogin.body.data.access_token;

    // 2. Login Admin
    const adminLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'AdminEduJi2026!' })
      .expect(200);
    adminToken = adminLogin.body.data.access_token;

    // 3. Ambil subject aktif untuk pembuatan soal
    const subjectRes = await db.query(`SELECT id FROM subjects WHERE is_active = true LIMIT 1`);
    subjectId = subjectRes.rows[0].id;
  });

  afterAll(async () => {
    // 1. Bersihkan soal yang dibuat selama pengujian
    if (createdQuestionIds.length > 0) {
      await db.query(
        `DELETE FROM questions WHERE id = ANY($1::uuid[])`,
        [createdQuestionIds],
      );
    }

    // 2. Bersihkan berkas fisik yang tersimpan di direktori uploads/questions
    for (const filename of uploadedFilesToCleanup) {
      const fullPath = path.join(uploadsDir, filename);
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch (e) {
          // ignore cleanup error
        }
      }
    }

    await app?.close();
  });

  describe('1. Validasi Tipe Berkas (MIME Type Filtering)', () => {
    it('berhasil mengunggah berkas format JPG / JPEG (200 OK)', async () => {
      const jpgBuffer = Buffer.from('FAKE_JPG_IMAGE_DATA_123456');
      const res = await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${teacherToken}`)
        .attach('file', jpgBuffer, {
          filename: 'soal-pecahan.jpg',
          contentType: 'image/jpeg',
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.url).toMatch(/^\/uploads\/questions\/.+\.jpg$/);
      expect(res.body.data.mime_type).toBe('image/jpeg');
      expect(res.body.data.size_bytes).toBe(jpgBuffer.length);

      const filename = res.body.data.filename;
      uploadedFilesToCleanup.push(filename);

      // Verifikasi berkas fisik benar-benar ada di disk
      const filePath = path.join(uploadsDir, filename);
      expect(fs.existsSync(filePath)).toBe(true);
      expect(fs.readFileSync(filePath)).toEqual(jpgBuffer);
    });

    it('berhasil mengunggah berkas format PNG (200 OK)', async () => {
      const pngBuffer = Buffer.from('FAKE_PNG_IMAGE_DATA_ABCDEFG');
      const res = await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${teacherToken}`)
        .attach('file', pngBuffer, {
          filename: 'diagram-daur-air.png',
          contentType: 'image/png',
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.url).toMatch(/^\/uploads\/questions\/.+\.png$/);
      expect(res.body.data.mime_type).toBe('image/png');

      const filename = res.body.data.filename;
      uploadedFilesToCleanup.push(filename);
      expect(fs.existsSync(path.join(uploadsDir, filename))).toBe(true);
    });

    it('berhasil mengunggah berkas format WebP (200 OK)', async () => {
      const webpBuffer = Buffer.from('FAKE_WEBP_IMAGE_DATA_XYZ123');
      const res = await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${teacherToken}`)
        .attach('file', webpBuffer, {
          filename: 'peta-indonesia.webp',
          contentType: 'image/webp',
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.url).toMatch(/^\/uploads\/questions\/.+\.webp$/);
      expect(res.body.data.mime_type).toBe('image/webp');

      const filename = res.body.data.filename;
      uploadedFilesToCleanup.push(filename);
      expect(fs.existsSync(path.join(uploadsDir, filename))).toBe(true);
    });

    it('menolak berkas format yang tidak didukung seperti .txt (400 Bad Request)', async () => {
      const txtBuffer = Buffer.from('Ini bukan gambar, ini file teks');
      const res = await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${teacherToken}`)
        .attach('file', txtBuffer, {
          filename: 'dokumen.txt',
          contentType: 'text/plain',
        })
        .expect(400);

      expect(res.body.message).toContain('Format file tidak didukung');
    });

    it('menolak berkas format PDF (400 Bad Request)', async () => {
      const pdfBuffer = Buffer.from('%PDF-1.4 dummy pdf content');
      const res = await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${teacherToken}`)
        .attach('file', pdfBuffer, {
          filename: 'dokumen.pdf',
          contentType: 'application/pdf',
        })
        .expect(400);

      expect(res.body.message).toContain('Format file tidak didukung');
    });
  });

  describe('2. Validasi Ukuran Berkas (Size Limit Filtering)', () => {
    it('berhasil menerima berkas yang ukurannya tepat pada batas 5 MB (5,242,880 bytes)', async () => {
      // 5 * 1024 * 1024 = 5242880 bytes
      const boundaryBuffer = Buffer.alloc(5 * 1024 * 1024, 'a');
      const res = await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${teacherToken}`)
        .attach('file', boundaryBuffer, {
          filename: 'tepat-5mb.jpg',
          contentType: 'image/jpeg',
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.size_bytes).toBe(5 * 1024 * 1024);

      const filename = res.body.data.filename;
      uploadedFilesToCleanup.push(filename);
      const filePath = path.join(uploadsDir, filename);
      expect(fs.existsSync(filePath)).toBe(true);
      expect(fs.statSync(filePath).size).toBe(5 * 1024 * 1024);
    });

    it('menolak berkas yang melebihi batas 5 MB (> 5 MB, misalnya 5 MB + 1024 bytes)', async () => {
      const oversizedBuffer = Buffer.alloc(5 * 1024 * 1024 + 1024, 'b');
      const res = await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${teacherToken}`)
        .attach('file', oversizedBuffer, {
          filename: 'oversized.png',
          contentType: 'image/png',
        });

      // Multer limits dapat menghasilkan status 400 atau 413
      expect([400, 413]).toContain(res.status);
    });
  });

  describe('3. Validasi Keamanan RBAC (D-50 & D-37)', () => {
    it('menolak request dari akun ADMIN dengan status 403 Forbidden (D-50 wewenang murni Guru)', async () => {
      const buffer = Buffer.from('admin-upload-attempt');
      await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${adminToken}`)
        .attach('file', buffer, {
          filename: 'admin-soal.png',
          contentType: 'image/png',
        })
        .expect(403);
    });

    it('menolak request tanpa autentikasi (401 Unauthorized)', async () => {
      const buffer = Buffer.from('anon-upload-attempt');
      await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .attach('file', buffer, {
          filename: 'anon-soal.png',
          contentType: 'image/png',
        })
        .expect(401);
    });

    it('menolak request jika field "file" tidak disertakan (400 Bad Request)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(400);

      expect(res.body.message).toContain('File gambar wajib disertakan');
    });
  });

  describe('4. Siklus Penuh: Upload -> Simpan Soal -> Tampilkan Kembali di Detail/Pratinjau (6 Langkah Baseline)', () => {
    it('menjalankan seluruh siklus integrasi dari upload fisik hingga gambar tampil kembali di detail soal dan URL statis', async () => {
      // Langkah 1, 2, 3, 4: Guru mengunggah gambar stimulus soal
      const imageContent = Buffer.from('BINARY_IMAGE_SIMULATION_GEOMETRI_BANGUN_DATAR');
      const uploadRes = await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${teacherToken}`)
        .attach('file', imageContent, {
          filename: 'geometri-segitiga.png',
          contentType: 'image/png',
        })
        .expect(200);

      const returnedUrl = uploadRes.body.data.url;
      const returnedFilename = uploadRes.body.data.filename;
      uploadedFilesToCleanup.push(returnedFilename);

      expect(returnedUrl).toBe(`/uploads/questions/${returnedFilename}`);
      expect(fs.existsSync(path.join(uploadsDir, returnedFilename))).toBe(true);

      // Langkah 5: Referensi gambar disimpan pada butir soal baru
      const createQuestionRes = await request(app.getHttpServer())
        .post('/api/v1/questions')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          subject_id: subjectId,
          question_type: 'MULTIPLE_CHOICE',
          content: 'E2E Siklus: Perhatikan gambar segitiga di atas. Berapakah luasnya jika alas 10 cm dan tinggi 6 cm?',
          weight: 15,
          attachment_ref: returnedUrl,
          options: [
            { option_label: 'A', content: '30 cm²', is_correct: true, display_order: 1 },
            { option_label: 'B', content: '60 cm²', is_correct: false, display_order: 2 },
          ],
        })
        .expect(201);

      const questionId = createQuestionRes.body.data.id;
      createdQuestionIds.push(questionId);

      expect(createQuestionRes.body.data.attachment_ref).toBe(returnedUrl);

      // Langkah 6A: Gambar dapat ditampilkan kembali ketika soal dibuka di detail (GET /questions/:id)
      const getDetailRes = await request(app.getHttpServer())
        .get(`/api/v1/questions/${questionId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(getDetailRes.body.data.id).toBe(questionId);
      expect(getDetailRes.body.data.attachment_ref).toBe(returnedUrl);
      expect(getDetailRes.body.data.content).toContain('Perhatikan gambar segitiga di atas');

      // Langkah 6B: URL statis yang disimpan dapat diakses langsung oleh browser/klien (HTTP GET 200 OK)
      const staticFetchRes = await request(app.getHttpServer())
        .get(returnedUrl)
        .expect(200);

      expect(staticFetchRes.headers['content-type']).toContain('image/png');
      expect(staticFetchRes.body).toEqual(imageContent);

      // Langkah 6C: Mengubah/memperbarui soal dengan gambar baru (PATCH /questions/:id)
      const secondImageContent = Buffer.from('BINARY_IMAGE_REVISI_LINGKARAN_123');
      const secondUploadRes = await request(app.getHttpServer())
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${teacherToken}`)
        .attach('file', secondImageContent, {
          filename: 'geometri-lingkaran-revisi.jpg',
          contentType: 'image/jpeg',
        })
        .expect(200);

      const secondUrl = secondUploadRes.body.data.url;
      const secondFilename = secondUploadRes.body.data.filename;
      uploadedFilesToCleanup.push(secondFilename);

      const updateQuestionRes = await request(app.getHttpServer())
        .patch(`/api/v1/questions/${questionId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .send({
          content: 'E2E Siklus Revisi: Perhatikan gambar lingkaran di atas.',
          attachment_ref: secondUrl,
        })
        .expect(200);

      expect(updateQuestionRes.body.data.attachment_ref).toBe(secondUrl);

      // Verifikasi ulang detail soal menyajikan gambar baru
      const recheckDetail = await request(app.getHttpServer())
        .get(`/api/v1/questions/${questionId}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(200);

      expect(recheckDetail.body.data.attachment_ref).toBe(secondUrl);

      // Verifikasi file kedua dapat diakses via URL statis
      const secondStaticFetch = await request(app.getHttpServer())
        .get(secondUrl)
        .expect(200);

      expect(secondStaticFetch.body).toEqual(secondImageContent);
    });
  });
});
