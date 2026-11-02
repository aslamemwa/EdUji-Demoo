-- ==============================================================================
-- EdUji - ST4-02: Setup Role & Hak Akses Database (PostgreSQL 16)
-- Sesuai Mandat Keamanan Audit ST4-01 & Prinsip Hak Akses Terkecil (Least Privilege)
-- ==============================================================================
-- Jalankan skrip ini sebagai superuser (postgres) pada database 'eduji_db':
-- psql -U postgres -d eduji_db -f database/00_init_roles_and_permissions.sql
-- ==============================================================================

-- 1. Buat Role Pemilik Database & Migrasi (eduji_db_owner) jika belum ada
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'eduji_db_owner') THEN
        CREATE ROLE eduji_db_owner WITH LOGIN PASSWORD 'eduji_owner_secret_dev';
    END IF;
END $$;

-- 2. Buat Role Runtime Backend Aplikasi (eduji_app_user) jika belum ada
-- Catatan Keamanan: eduji_app_user BUKAN superuser, BUKAN pemilik tabel,
-- dan BUKAN anggota role eduji_db_owner.
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'eduji_app_user') THEN
        CREATE ROLE eduji_app_user WITH LOGIN PASSWORD 'eduji_app_secret_dev';
    END IF;
END $$;

-- 3. Kepemilikan Schema & Akses Database
ALTER DATABASE eduji_db OWNER TO eduji_db_owner;
GRANT CONNECT ON DATABASE eduji_db TO eduji_app_user;

\connect eduji_db

ALTER SCHEMA public OWNER TO eduji_db_owner;
GRANT USAGE ON SCHEMA public TO eduji_app_user;

-- 4. Transfer Kepemilikan Seluruh Tabel ke eduji_db_owner
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE format('ALTER TABLE public.%I OWNER TO eduji_db_owner;', r.tablename);
    END LOOP;
END $$;

-- 5. Berikan Hak Akses CRUD Standar ke eduji_app_user untuk Operasional Runtime
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO eduji_app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO eduji_app_user;

-- 6. PENEGAKAN KEAMANAN D-50 / ST4-01: Proteksi Append-Only pada audit_logs
-- Karena eduji_app_user BUKAN pemilik tabel audit_logs, REVOKE ini efektif secara fisik!
REVOKE UPDATE, DELETE, TRUNCATE ON public.audit_logs FROM eduji_app_user;
GRANT SELECT, INSERT ON public.audit_logs TO eduji_app_user;

-- 7. Pengaturan Hak Akses Bawaan (Default Privileges) untuk Tabel Masa Depan
ALTER DEFAULT PRIVILEGES FOR ROLE eduji_db_owner IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO eduji_app_user;

ALTER DEFAULT PRIVILEGES FOR ROLE eduji_db_owner IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO eduji_app_user;

-- Konfirmasi Pengaturan Selesai
SELECT rolname, rolsuper, rolinherit, rolcanlogin 
FROM pg_roles 
WHERE rolname IN ('eduji_db_owner', 'eduji_app_user');
