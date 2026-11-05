import { Injectable, NotFoundException } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class ExportService {
  constructor(private readonly db: DatabaseService) {}

  async generateGradesExcel(examId: string, classGroupId?: string): Promise<{ buffer: Buffer; filename: string }> {
    // 1. Ambil informasi wadah ujian
    const { rows: examRows } = await this.db.query(
      `SELECT e.id, e.title, s.name AS subject_name
       FROM exams e
       JOIN subjects s ON s.id = e.subject_id
       WHERE e.id = $1`,
      [examId],
    );

    if (examRows.length === 0) {
      throw new NotFoundException({
        statusCode: 404,
        error: 'Not Found',
        message: 'Wadah ujian tidak ditemukan.',
      });
    }

    const exam = examRows[0];

    // 2. Kueri data percobaan pengerjaan siswa
    const conditions = ['ea.exam_id = $1'];
    const values: any[] = [examId];

    if (classGroupId) {
      conditions.push('ea.class_group_id = $2');
      values.push(classGroupId);
    }

    const sql = `
      SELECT ea.id AS attempt_id,
             ea.student_id,
             s.student_id AS student_nis,
             s.full_name AS student_name,
             cg.name AS class_name,
             ea.attempt_number,
             ea.state,
             ea.arrival_status,
             ea.provisional_score,
             ea.final_score,
             ea.grading_state,
             ea.is_published,
             ea.submitted_at,
             (
               SELECT COUNT(*)::int
               FROM answers a
               JOIN questions q ON q.id = a.question_id
               WHERE a.exam_attempt_id = ea.id
                 AND q.question_type = 'ESSAY'
                 AND a.review_state = 'NEEDS_REVIEW'
             ) AS unreviewed_essay_count
      FROM exam_attempts ea
      JOIN students s ON s.id = ea.student_id
      JOIN class_groups cg ON cg.id = ea.class_group_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY cg.name ASC, s.full_name ASC, ea.submitted_at ASC
    `;

    const { rows: attempts } = await this.db.query(sql, values);

    // 3. Bangun berkas Excel dengan ExcelJS (D-65)
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'EdUji CBT';
    workbook.created = new Date();

    const sheet = workbook.addWorksheet('Rekap Nilai Ujian', {
      pageSetup: { orientation: 'landscape', paperSize: 9 },
    });

    // Judul Dokumen
    sheet.mergeCells('A1:K1');
    const titleCell = sheet.getCell('A1');
    titleCell.value = 'REKAPITULASI HASIL UJIAN SEKOLAH — ED UJI';
    titleCell.font = { bold: true, size: 14, color: { argb: 'FF0F172A' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'left' };

    sheet.mergeCells('A2:K2');
    const subCell = sheet.getCell('A2');
    subCell.value = `Ujian: ${exam.title} | Mata Pelajaran: ${exam.subject_name}`;
    subCell.font = { bold: true, size: 11, color: { argb: 'FF334155' } };

    sheet.mergeCells('A3:K3');
    const metaCell = sheet.getCell('A3');
    const nowWita = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Makassar',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date());
    metaCell.value = `Dicetak: ${nowWita} WITA | Standar Format Bersih (Keputusan D-65)`;
    metaCell.font = { italic: true, size: 9, color: { argb: 'FF64748B' } };

    sheet.addRow([]); // Baris kosong 4

    // Header Tabel (Baris 5)
    const headerRow = sheet.addRow([
      'No.',
      'NIS Siswa',
      'Nama Lengkap Siswa',
      'Rombel Kelas',
      'Percobaan',
      'Waktu Pengiriman (WITA)',
      'Status Pengiriman',
      'Nilai Otomatis (Sementara)',
      'Status Koreksi Esai',
      'Nilai Akhir Siswa',
      'Status Publikasi',
    ]);

    headerRow.height = 28;
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE2E8F0' },
      };
      cell.font = { bold: true, size: 10, color: { argb: 'FF0F172A' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FF94A3B8' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
    });

    // Lebar kolom terukur
    sheet.getColumn(1).width = 6;
    sheet.getColumn(2).width = 15;
    sheet.getColumn(3).width = 30;
    sheet.getColumn(4).width = 14;
    sheet.getColumn(5).width = 14;
    sheet.getColumn(6).width = 24;
    sheet.getColumn(7).width = 18;
    sheet.getColumn(8).width = 24;
    sheet.getColumn(9).width = 22;
    sheet.getColumn(10).width = 18;
    sheet.getColumn(11).width = 18;

    // Isi Baris Data
    attempts.forEach((att, index) => {
      const submittedWita = att.submitted_at
        ? new Intl.DateTimeFormat('id-ID', {
            timeZone: 'Asia/Makassar',
            dateStyle: 'medium',
            timeStyle: 'short',
          }).format(new Date(att.submitted_at)) + ' WITA'
        : '-';

      const arrivalText =
        att.arrival_status === 'LATE' ? 'Terlambat (D-63)' : 'Tepat Waktu';

      const unreviewed = att.unreviewed_essay_count ?? 0;
      const gradingStatusText =
        unreviewed > 0
          ? `${unreviewed} Esai Butuh Dinilai`
          : 'Selesai Diperiksa';

      const finalScoreText =
        unreviewed === 0 && att.final_score !== null
          ? Number(att.final_score).toFixed(2)
          : 'Belum Final';

      const publishedText = att.is_published ? 'Dipublikasikan' : 'Draf';

      const row = sheet.addRow([
        index + 1,
        att.student_nis,
        att.student_name,
        att.class_name,
        `Ke-${att.attempt_number}`,
        submittedWita,
        arrivalText,
        att.provisional_score !== null ? Number(att.provisional_score).toFixed(2) : '0.00',
        gradingStatusText,
        finalScoreText,
        publishedText,
      ]);

      row.height = 20;
      row.eachCell((cell, colNumber) => {
        cell.font = { size: 10, color: { argb: 'FF1E293B' } };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFF1F5F9' } },
          left: { style: 'thin', color: { argb: 'FFF1F5F9' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFF1F5F9' } },
        };
        // Perataan teks vs angka
        if ([1, 2, 4, 5, 6, 7, 8, 9, 10, 11].includes(colNumber)) {
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
        } else {
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
        }
      });
    });

    const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
    const cleanTitle = exam.title.replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `Rekap_Nilai_${cleanTitle}.xlsx`;

    return { buffer, filename };
  }
}
