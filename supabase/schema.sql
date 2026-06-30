-- ==============================================================================
-- SCHEMA SUPABASE: SISTEMA DE SORTEO FRAY
-- ==============================================================================

-- Habilitar extensión UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. ENUMS
-- ==========================================
CREATE TYPE role_type AS ENUM ('superadmin', 'operador');
CREATE TYPE cycle_status AS ENUM ('draft', 'open', 'closed', 'archived');
CREATE TYPE applicant_status AS ENUM ('registered', 'titular', 'suplente');
CREATE TYPE validation_status AS ENUM ('pending', 'approved', 'rejected');

-- ==========================================
-- 2. TABLAS
-- ==========================================

-- Tabla PROFILES (Vinculada a auth.users de Supabase)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role role_type NOT NULL DEFAULT 'operador',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabla CYCLES (Ciclos de Sorteo)
CREATE TABLE cycles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    year INTEGER NOT NULL UNIQUE,
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    lottery_date TIMESTAMP WITH TIME ZONE,
    max_quota INTEGER NOT NULL DEFAULT 0,
    status cycle_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_by UUID REFERENCES profiles(id)
);

-- Tabla APPLICANTS (Aspirantes)
CREATE TABLE applicants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cycle_id UUID NOT NULL REFERENCES cycles(id) ON DELETE CASCADE,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    dni VARCHAR(20) NOT NULL,
    birth_date DATE NOT NULL,
    parent_name VARCHAR(255) NOT NULL,
    parent_email VARCHAR(255) NOT NULL,
    parent_phone VARCHAR(50) NOT NULL,
    dni_front_url VARCHAR(1000) NOT NULL,
    dni_back_url VARCHAR(1000) NOT NULL,
    status applicant_status NOT NULL DEFAULT 'registered',
    validation_status validation_status NOT NULL DEFAULT 'pending',
    
    -- Número único de sorteo correlativo (Ej. 1, 2, 3...)
    lottery_number INTEGER, 

    -- Posición final en la lista luego de ejecutar el sorteo
    lottery_position INTEGER, 
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_by UUID REFERENCES profiles(id),
    
    -- Restricción para evitar DNI duplicados en un mismo ciclo
    CONSTRAINT unique_dni_per_cycle UNIQUE (cycle_id, dni),
    -- Restricción para asegurar que no haya dos aspirantes con el mismo número de sorteo en el ciclo
    CONSTRAINT unique_lottery_number_per_cycle UNIQUE (cycle_id, lottery_number)
);

-- Tabla LOTTERY_RESULTS (Historial de Resultados)
CREATE TABLE lottery_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cycle_id UUID NOT NULL REFERENCES cycles(id) ON DELETE CASCADE,
    titulares_count INTEGER NOT NULL,
    suplentes_count INTEGER NOT NULL,
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    executed_by UUID NOT NULL REFERENCES profiles(id)
);

-- ==========================================
-- 3. TRIGGERS Y FUNCIONES
-- ==========================================

-- Función para asignar el Número de Sorteo de forma autoincremental por Ciclo
CREATE OR REPLACE FUNCTION assign_lottery_number()
RETURNS TRIGGER AS $$
BEGIN
    -- Bloquear el registro del ciclo temporalmente para evitar race conditions
    PERFORM 1 FROM cycles WHERE id = NEW.cycle_id FOR UPDATE;

    -- Calcular el siguiente número
    SELECT COALESCE(MAX(lottery_number), 0) + 1
    INTO NEW.lottery_number
    FROM applicants
    WHERE cycle_id = NEW.cycle_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_assign_lottery_number
BEFORE INSERT ON applicants
FOR EACH ROW
EXECUTE FUNCTION assign_lottery_number();

-- ==========================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ==========================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE applicants ENABLE ROW LEVEL SECURITY;
ALTER TABLE lottery_results ENABLE ROW LEVEL SECURITY;

-- Políticas para Profiles
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Superadmin can insert profiles" ON profiles FOR INSERT WITH CHECK (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'superadmin'
);
CREATE POLICY "Superadmin can update profiles" ON profiles FOR UPDATE USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'superadmin'
);
CREATE POLICY "Superadmin can delete profiles" ON profiles FOR DELETE USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'superadmin'
);

-- Políticas para Cycles
CREATE POLICY "Cycles are viewable by everyone" ON cycles FOR SELECT USING (true);
CREATE POLICY "Admins can insert cycles" ON cycles FOR INSERT WITH CHECK (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('superadmin', 'operador')
);
CREATE POLICY "Admins can update cycles" ON cycles FOR UPDATE USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('superadmin', 'operador')
);

-- Políticas para Applicants
CREATE POLICY "Applicants are viewable by everyone" ON applicants FOR SELECT USING (true);
CREATE POLICY "Anyone can insert applicants (Public Form)" ON applicants FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can update applicants" ON applicants FOR UPDATE USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('superadmin', 'operador')
);

-- Políticas para Lottery Results
CREATE POLICY "Lottery results are viewable by everyone" ON lottery_results FOR SELECT USING (true);
CREATE POLICY "Admins can insert lottery results" ON lottery_results FOR INSERT WITH CHECK (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('superadmin', 'operador')
);

-- ==========================================
-- 5. STORAGE BUCKETS
-- ==========================================
-- Si no has creado el bucket, ejecútalo o créalo en el panel:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('dni_images', 'dni_images', false);

-- Políticas RLS para Storage (Asegurarse que storage.objects tenga RLS habilitado)
-- Permitir que cualquier persona (incluso sin login) pueda SUBIR fotos (INSERT)
CREATE POLICY "Public Uploads" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'dni_images');

-- Permitir que CUALQUIERA (incluyendo anónimos) pueda LEER fotos (SELECT)
-- Esto es necesario para que getPublicUrl devuelva la imagen en algunos entornos,
-- o puedes limitarlo solo a los operadores si usas createSignedUrl (como estamos haciendo).
-- Dejamos SELECT abierto para los operadores:
CREATE POLICY "Operadores pueden ver" ON storage.objects FOR SELECT USING (bucket_id = 'dni_images');
