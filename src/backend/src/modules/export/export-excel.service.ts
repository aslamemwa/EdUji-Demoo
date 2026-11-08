import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { DatabaseService } from '../../database/database.service';

export interface ExportFilterOptions {
  classGroupId?: string;
  className?: string;
}

@Injectable()
export class ExportExcelService {
  private readonly logger = new Logger(ExportExcelService.name);

  constructor(private readonly databaseService: DatabaseService) {}

  /**
   * Menghasilkan berkas Excel (.xlsx) rekapitulasi nilai resmi SDIT Al-Farih (Kepatuhan D-65)
   */
  async generateExamSummaryExcel(examId: string, filter?: ExportFilterOptions): Promise<{
    buffer: Buffer;
    filename: string;
    examTitle: string;
    totalStudents: number;
  }> {
    // 1. Ambil metadata paket ujian
    const examRes = await this.databaseService.query(
      `SELECT 
         e.*,
         s.name AS subject_name,
         u.full_name AS teacher_name
       FROM exams e
       JOIN subjects s ON s.id = e.subject_id
       JOIN users u ON u.id = e.created_by
       WHERE e.id = $1`,
      [examId],
    );

    if (examRes.rows.length === 0) {
      throw new NotFoundException(`Paket ujian dengan ID '${examId}' tidak ditemukan.`);
    }

    const exam = examRes.rows[0];

    // 2. Ambil profil sekolah
    let profile = {
      school_name: 'SDIT AL-FARIH',
      foundation_name: 'YAYASAN AL-FARIH MAKASSAR',
      timezone: 'Asia/Makassar',
    };
    try {
      const profileRes = await this.databaseService.query(
        'SELECT school_name, timezone FROM school_profile ORDER BY updated_at DESC LIMIT 1',
      );
      if (profileRes.rows.length > 0) {
        profile.school_name = profileRes.rows[0].school_name || profile.school_name;
        profile.timezone = profileRes.rows[0].timezone || profile.timezone;
      }
    } catch (e) {
      // Fallback profil bawaan
    }

    // 3. Evaluasi filter rombel kelas jika ada
    let classCondition = '';
    const queryParams: any[] = [examId];
    let resolvedClassName = 'Semua Kelas';

    if (filter?.classGroupId || filter?.className) {
      const clsIdentifier = (filter.classGroupId || filter.className)!.trim();
      queryParams.push(clsIdentifier);
      classCondition = `AND (cg.id::text = $2 OR LOWER(cg.name) = LOWER($2))`;

      const cgRes = await this.databaseService.query(
        `SELECT name FROM class_groups WHERE id::text = $1 OR LOWER(name) = LOWER($1)`,
        [clsIdentifier],
      );
      if (cgRes.rows.length > 0) {
        resolvedClassName = `Kelas ${cgRes.rows[0].name}`;
      }
    }

    // 4. Ambil lembar pengerjaan siswa beserta jawaban
    const attemptsRes = await this.databaseService.query(
      `SELECT 
         ea.id AS attempt_id,
         ea.student_id AS student_uuid,
         ea.attempt_number,
         ea.state,
         ea.arrival_status,
         ea.has_late_answers,
         ea.provisional_score,
         ea.grading_state,
         ea.final_score,
         ea.submitted_at,
         st.student_id AS student_code,
         st.full_name AS student_name,
         cg.id AS class_group_id,
         cg.name AS class_name
       FROM exam_attempts ea
       JOIN students st ON st.id = ea.student_id
       JOIN class_groups cg ON cg.id = ea.class_group_id
       WHERE ea.exam_id = $1 ${classCondition}
       ORDER BY cg.name ASC, st.full_name ASC`,
      queryParams,
    );

    const attempts = attemptsRes.rows;
    const attemptIds = attempts.map((a) => a.attempt_id);

    // Ambil rincian jawaban untuk menghitung skor uraian/manual jika ada
    const essayScoresMap: Record<string, number> = {};
    if (attemptIds.length > 0) {
      const ansRes = await this.databaseService.query(
        `SELECT 
           a.exam_attempt_id,
           COALESCE(a.final_score, a.auto_score, 0)::decimal AS score,
           q.question_type
         FROM answers a
         JOIN questions q ON q.id = a.question_id
         WHERE a.exam_attempt_id = ANY($1::uuid[]) AND q.question_type = 'ESSAY'`,
        [attemptIds],
      );

      ansRes.rows.forEach((r) => {
        if (!essayScoresMap[r.exam_attempt_id]) {
          essayScoresMap[r.exam_attempt_id] = 0;
        }
        essayScoresMap[r.exam_attempt_id] += Number(r.score);
      });
    }

    // 5. Susun Buku Kerja Excel (ExcelJS)
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'EduJi Enterprise CBT SDIT Al-Farih';
    workbook.created = new Date();

    const sheetName = resolvedClassName.replace(/[^a-zA-Z0-9_\s]/g, '').slice(0, 30) || 'Rekap Nilai';
    const worksheet = workbook.addWorksheet(sheetName, {
      pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
      views: [{ showGridLines: true }],
    });

    const kkm = 75; // Standar KKM SDIT Al-Farih

    // Warna resmi SDIT Al-Farih: Emerald Green (#166534 / #16A34A)
    const PRIMARY_COLOR = 'FF166534';
    const PRIMARY_LIGHT = 'FFF0FDF4';
    const BORDER_COLOR = 'FFCBD5E1';

    // A. KOP RESMI SEKOLAH
    worksheet.mergeCells('A1:H1');
    const row1 = worksheet.getCell('A1');
    row1.value = (profile.foundation_name || 'YAYASAN AL-FARIH MAKASSAR').toUpperCase();
    row1.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FF334155' } };
    row1.alignment = { horizontal: 'center', vertical: 'middle' };

    worksheet.mergeCells('A2:H2');
    const row2 = worksheet.getCell('A2');
    row2.value = (profile.school_name || 'SDIT AL-FARIH MAKASSAR').toUpperCase();
    row2.font = { name: 'Arial', size: 14, bold: true, color: { argb: PRIMARY_COLOR } };
    row2.alignment = { horizontal: 'center', vertical: 'middle' };

    worksheet.mergeCells('A3:H3');
    const row3 = worksheet.getCell('A3');
    row3.value = 'REKAPITULASI EVALUASI HASIL BELAJAR SISWA';
    row3.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FF0D1526' } };
    row3.alignment = { horizontal: 'center', vertical: 'middle' };

    worksheet.addRow([]); // Baris 4 kosong

    // B. METADATA UJIAN & KELAS (Baris 5 & 6)
    const metaRow1 = worksheet.addRow([
      'Mata Pelajaran:',
      exam.subject_name,
      '',
      'Kelas:',
      resolvedClassName,
      '',
      'Standar KKM:',
      kkm,
    ]);
    metaRow1.font = { name: 'Arial', size: 10 };
    metaRow1.getCell(1).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF475569' } };
    metaRow1.getCell(4).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF475569' } };
    metaRow1.getCell(7).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF475569' } };
    metaRow1.getCell(8).font = { name: 'Arial', size: 10, bold: true, color: { argb: PRIMARY_COLOR } };

    const metaRow2 = worksheet.addRow([
      'Paket Ujian:',
      exam.title,
      '',
      'Guru Pengampu:',
      exam.teacher_name,
      '',
      'Toleransi Waktu:',
      `${exam.late_tolerance_minutes} Menit`,
    ]);
    metaRow2.font = { name: 'Arial', size: 10 };
    metaRow2.getCell(1).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF475569' } };
    metaRow2.getCell(4).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF475569' } };
    metaRow2.getCell(7).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF475569' } };

    worksheet.addRow([]); // Baris 7 kosong

    // C. HEADER TABEL NILAI (Baris 8)
    const headerRow = worksheet.addRow([
      'No',
      'NISN / ID Siswa',
      'Nama Lengkap Siswa',
      'Skor Objektif (Auto)',
      'Skor Uraian/Manual',
      'Nilai Akhir',
      'KKM',
      'Keterangan',
    ]);
    headerRow.height = 26;

    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: PRIMARY_COLOR },
      };
      cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FF0F3F21' } },
        bottom: { style: 'thin', color: { argb: 'FF0F3F21' } },
        left: { style: 'thin', color: { argb: 'FF0F3F21' } },
        right: { style: 'thin', color: { argb: 'FF0F3F21' } },
      };
    });

    // D. DATA SISWA & PENGERJAAN
    const startDataRow = 9;
    let currentRowNum = startDataRow;

    if (attempts.length === 0) {
      const emptyRow = worksheet.addRow(['-', '-', 'Belum ada lembar pengerjaan siswa', 0, 0, 0, kkm, 'BELUM ADA DATA']);
      emptyRow.height = 22;
      emptyRow.alignment = { vertical: 'middle' };
      currentRowNum++;
    } else {
      attempts.forEach((att, idx) => {
        const objScore = att.provisional_score !== null ? Number(att.provisional_score) : 0;
        const essayScore = essayScoresMap[att.attempt_id] || 0;
        const isFinal = att.grading_state === 'FULLY_GRADED';
        const finalScore = isFinal
          ? (att.final_score !== null ? Number(att.final_score) : objScore + essayScore)
          : null;

        let statusText = 'MENUNGGU KOREKSI';
        let statusColor = 'FFD97706'; // Amber / Orange
        if (att.state === 'IN_PROGRESS') {
          // ST7-04: Lembar autosave yang belum dikirim siswa tidak boleh terbaca sebagai nilai resmi
          statusText = 'BELUM DIKUMPULKAN';
          statusColor = 'FF64748B'; // Slate
        } else if (isFinal && finalScore !== null) {
          if (finalScore >= kkm) {
            statusText = 'TUNTAS';
            statusColor = 'FF166534'; // Hijau Tuntas
          } else {
            statusText = 'REMEDIAL';
            statusColor = 'FFDC2626'; // Merah Remedial
          }
        }

        const dataRow = worksheet.addRow([
          idx + 1,
          att.student_code,
          att.student_name,
          objScore,
          essayScore > 0 ? essayScore : '-',
          finalScore !== null ? finalScore : 'Belum Final',
          kkm,
          statusText,
        ]);
        dataRow.height = 22;

        const isEven = idx % 2 === 1;
        const bgRowColor = isEven ? 'FFF8FAFC' : 'FFFFFFFF';

        dataRow.eachCell((cell, colNumber) => {
          cell.font = { name: 'Arial', size: 10 };
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: bgRowColor },
          };
          cell.border = {
            top: { style: 'thin', color: { argb: BORDER_COLOR } },
            bottom: { style: 'thin', color: { argb: BORDER_COLOR } },
            left: { style: 'thin', color: { argb: BORDER_COLOR } },
            right: { style: 'thin', color: { argb: BORDER_COLOR } },
          };

          // Alignment sel
          if (colNumber === 1 || colNumber === 2 || colNumber === 7) {
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
          } else if (colNumber === 3) {
            cell.alignment = { horizontal: 'left', vertical: 'middle' };
          } else if (colNumber === 4 || colNumber === 5 || colNumber === 6) {
            cell.alignment = { horizontal: 'right', vertical: 'middle' };
          } else if (colNumber === 8) {
            cell.alignment = { horizontal: 'center', vertical: 'middle' };
            cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: statusColor } };
          }
        });

        currentRowNum++;
      });
    }

    const endDataRow = currentRowNum - 1;

    // E. RINGKASAN STATISTIK KELAS (FOOTER)
    worksheet.addRow([]); // Baris pemisah

    const statHeaderRow = worksheet.addRow(['Ringkasan Statistik Kelas', '', '', '']);
    statHeaderRow.getCell(1).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF1E293B' } };
    worksheet.mergeCells(`A${currentRowNum + 1}:D${currentRowNum + 1}`);
    statHeaderRow.getCell(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE2E8F0' },
    };

    if (attempts.length > 0) {
      const avgRow = worksheet.addRow([
        'Rata-rata Nilai:',
        { formula: `AVERAGE(F${startDataRow}:F${endDataRow})` },
      ]);
      avgRow.getCell(1).font = { name: 'Arial', size: 9, bold: true };
      avgRow.getCell(2).numFmt = '0.0';

      const maxRow = worksheet.addRow([
        'Nilai Tertinggi:',
        { formula: `MAX(F${startDataRow}:F${endDataRow})` },
      ]);
      maxRow.getCell(1).font = { name: 'Arial', size: 9, bold: true };
      maxRow.getCell(2).numFmt = '0.0';

      const minRow = worksheet.addRow([
        'Nilai Terendah:',
        { formula: `MIN(F${startDataRow}:F${endDataRow})` },
      ]);
      minRow.getCell(1).font = { name: 'Arial', size: 9, bold: true };
      minRow.getCell(2).numFmt = '0.0';

      const passRow = worksheet.addRow([
        'Siswa Tuntas:',
        { formula: `COUNTIF(H${startDataRow}:H${endDataRow}, "TUNTAS")` },
      ]);
      passRow.getCell(1).font = { name: 'Arial', size: 9, bold: true };

      const remRow = worksheet.addRow([
        'Siswa Remedial:',
        { formula: `COUNTIF(H${startDataRow}:H${endDataRow}, "REMEDIAL")` },
      ]);
      remRow.getCell(1).font = { name: 'Arial', size: 9, bold: true };
    }

    // F. LEBAR KOLOM PRESISI
    worksheet.columns = [
      { width: 6 },  // A: No
      { width: 18 }, // B: NISN
      { width: 34 }, // C: Nama Lengkap
      { width: 22 }, // D: Skor Objektif
      { width: 22 }, // E: Skor Uraian
      { width: 18 }, // F: Nilai Akhir
      { width: 10 }, // G: KKM
      { width: 22 }, // H: Keterangan
    ];

    // G. Generate Buffer
    const arrayBuffer = await workbook.xlsx.writeBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const safeTitle = exam.title.replace(/[^a-zA-Z0-9_\-]/g, '_');
    const safeSub = exam.subject_name.replace(/[^a-zA-Z0-9_\-]/g, '_');
    const filename = `Rekap_Nilai_SDIT_AlFarih_${safeSub}_${safeTitle}.xlsx`;

    return {
      buffer,
      filename,
      examTitle: exam.title,
      totalStudents: attempts.length,
    };
  }
}
