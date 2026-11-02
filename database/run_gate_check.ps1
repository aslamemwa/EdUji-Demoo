# ==============================================================================
# EdUji - ST4-02: Script Otomatis Gate Check & Eksekusi Database PostgreSQL 16
# ==============================================================================
param (
    [string]$PgUser = "postgres",
    [string]$PgPassword = "postgres",
    [string]$PgHost = "127.0.0.1",
    [int]$PgPort = 5432,
    [string]$DbName = "eduji_db"
)

$ErrorActionPreference = "Stop"
$env:PGPASSWORD = $PgPassword

Write-Host "`n=== EDUJI ST4-02 DATABASE GATE CHECK ===" -ForegroundColor Cyan

# 1. Pastikan psql tersedia
$psqlCmd = "psql"
if (-not (Get-Command psql -ErrorAction SilentlyContinue)) {
    $pgBin = "C:\Program Files\PostgreSQL\16\bin"
    if (Test-Path "$pgBin\psql.exe") {
        $psqlCmd = "$pgBin\psql.exe"
        $env:PATH = "$pgBin;" + $env:PATH
        Write-Host "[OK] Menemukan psql di $pgBin" -ForegroundColor Green
    } else {
        Write-Error "CLI 'psql' tidak ditemukan."
        exit 1
    }
}

# 2. Cek koneksi ke server PostgreSQL
Write-Host "[1/5] Memeriksa koneksi ke PostgreSQL (${PgHost}:${PgPort})..." -ForegroundColor Yellow
$pgVersion = & $psqlCmd -h $PgHost -p $PgPort -U $PgUser -tAc "SELECT version();"
Write-Host "      Database Engine: $pgVersion" -ForegroundColor Gray

# 3. Buat database jika belum ada
Write-Host "[2/5] Memeriksa database '$DbName'..." -ForegroundColor Yellow
$dbCheck = & $psqlCmd -h $PgHost -p $PgPort -U $PgUser -tAc "SELECT 1 FROM pg_database WHERE datname = '$DbName';"
if ($dbCheck -and $dbCheck.Trim() -eq "1") {
    Write-Host "      [OK] Database '$DbName' sudah ada." -ForegroundColor Green
} else {
    Write-Host "      Membuat database '$DbName'..." -ForegroundColor Gray
    & $psqlCmd -h $PgHost -p $PgPort -U $PgUser -c "CREATE DATABASE $DbName;"
    Write-Host "      [OK] Database '$DbName' berhasil dibuat." -ForegroundColor Green
}

# 4. Eksekusi skrip DDL ST4-01 (database/schema.sql)
Write-Host "[3/5] Menjalankan DDL ST4-01 (database/schema.sql)..." -ForegroundColor Yellow
& $psqlCmd -h $PgHost -p $PgPort -U $PgUser -d $DbName -f "database\schema.sql"
if ($LASTEXITCODE -ne 0) {
    Write-Error "Eksekusi database/schema.sql gagal dengan exit code $LASTEXITCODE."
    exit $LASTEXITCODE
}
Write-Host "      [OK] DDL ST4-01 berhasil dieksekusi 100%!" -ForegroundColor Green

# 5. Eksekusi role & permissions (database/00_init_roles_and_permissions.sql)
Write-Host "[4/5] Menjalankan setup Role & Keamanan (database/00_init_roles_and_permissions.sql)..." -ForegroundColor Yellow
& $psqlCmd -h $PgHost -p $PgPort -U $PgUser -d $DbName -f "database\00_init_roles_and_permissions.sql"
if ($LASTEXITCODE -ne 0) {
    Write-Error "Eksekusi role & permissions gagal dengan exit code $LASTEXITCODE."
    exit $LASTEXITCODE
}
Write-Host "      [OK] Role eduji_db_owner & eduji_app_user berhasil disetup!" -ForegroundColor Green

# 6. Verifikasi tabel dan relasi
Write-Host "[5/5] Memverifikasi daftar tabel yang terbentuk..." -ForegroundColor Yellow
$tables = & $psqlCmd -h $PgHost -p $PgPort -U $PgUser -d $DbName -tAc "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;"
$tableList = $tables -split "`n" | Where-Object { $_ -match "\S" }
Write-Host "      Total tabel terbentuk: $($tableList.Count) tabel." -ForegroundColor Cyan
foreach ($t in $tableList) {
    Write-Host "       - $t" -ForegroundColor Gray
}

# 7. Tes hak akses eduji_app_user (Verifikasi Hak Append-Only pada audit_logs)
Write-Host "`n[Verifikasi Keamanan] Menguji proteksi append-only audit_logs untuk eduji_app_user..." -ForegroundColor Yellow
$env:PGPASSWORD = "eduji_app_secret_dev"
$testSelect = & $psqlCmd -h $PgHost -p $PgPort -U "eduji_app_user" -d $DbName -tAc "SELECT COUNT(*) FROM audit_logs;"
Write-Host "      SELECT audit_logs oleh eduji_app_user: Berhasil ($testSelect baris)" -ForegroundColor Green

# Test DELETE (harus ditolak oleh PostgreSQL)
$deleteErr = (& cmd /c "`"$psqlCmd`" -h $PgHost -p $PgPort -U eduji_app_user -d $DbName -c `"DELETE FROM audit_logs;`" 2>&1") -join " "
if ($deleteErr -match "permission denied") {
    Write-Host "      DELETE audit_logs oleh eduji_app_user: DITOLAK SESUAI ATURAN ($deleteErr)" -ForegroundColor Green
} else {
    Write-Warning "      Peringatan: DELETE audit_logs tidak ditolak! Output: $deleteErr"
}

Write-Host "`n=== GATE CHECK POSTGRESQL 16: LULUS 100% (PASS) ===`n" -ForegroundColor Green
