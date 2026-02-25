-- Tabla de codigos de acceso por fecha
CREATE TABLE IF NOT EXISTS access_codes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    valid_date DATE NOT NULL,
    trading_concept VARCHAR(200) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indice para busqueda por fecha
CREATE INDEX IF NOT EXISTS idx_access_codes_date ON access_codes(valid_date);
CREATE INDEX IF NOT EXISTS idx_access_codes_code ON access_codes(code);

-- Tabla de uso de codigos (control por IP)
CREATE TABLE IF NOT EXISTS code_usage (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code VARCHAR(50) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    user_agent TEXT
);

-- Indices para control de acceso
CREATE INDEX IF NOT EXISTS idx_code_usage_code ON code_usage(code);
CREATE INDEX IF NOT EXISTS idx_code_usage_ip ON code_usage(ip_address);
CREATE INDEX IF NOT EXISTS idx_code_usage_expires ON code_usage(expires_at);
CREATE INDEX IF NOT EXISTS idx_code_usage_active ON code_usage(is_active);

-- Tabla de aplicaciones VIP
CREATE TABLE IF NOT EXISTS vip_applications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombres VARCHAR(100) NOT NULL,
    apellido_paterno VARCHAR(100) NOT NULL,
    apellido_materno VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    country_code VARCHAR(10) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    wallet_address VARCHAR(42) NOT NULL,
    plan_selected VARCHAR(10) NOT NULL CHECK (plan_selected IN ('100', '300')),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
    transaction_receipt_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vip_applications_email ON vip_applications(email);
CREATE INDEX IF NOT EXISTS idx_vip_applications_status ON vip_applications(status);

-- Row Level Security
ALTER TABLE access_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE code_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE vip_applications ENABLE ROW LEVEL SECURITY;

-- Politicas para access_codes
CREATE POLICY "Allow anonymous read access_codes" ON access_codes
    FOR SELECT TO anon USING (true);

-- Politicas para code_usage
CREATE POLICY "Allow anonymous insert code_usage" ON code_usage
    FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow anonymous select code_usage" ON code_usage
    FOR SELECT TO anon USING (true);

-- Politicas para vip_applications
CREATE POLICY "Allow anonymous inserts" ON vip_applications
    FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow authenticated read" ON vip_applications
    FOR SELECT TO authenticated USING (true);

-- Insertar codigos de acceso
INSERT INTO access_codes (code, valid_date, trading_concept) VALUES
('Alpha8#', '2026-02-24', 'Rendimiento excedente'),
('Liquidez3$', '2026-02-25', 'Disponibilidad de contrapartida'),
('Spread7!', '2026-02-26', 'Diferencial de precios'),
('Hedge1%', '2026-02-27', 'Cobertura de riesgo'),
('Pivot9&', '2026-02-28', 'Punto de giro del mercado'),
('Scalp2*', '2026-03-01', 'Operativa de alta frecuencia'),
('Bullish5#', '2026-03-02', 'Sentimiento alcista'),
('Bearish4$', '2026-03-03', 'Sentimiento bajista'),
('Margin6!', '2026-03-04', 'Apalancamiento operativo'),
('Delta0%', '2026-03-05', 'Sensibilidad de opcion'),
('Gamma1&', '2026-03-06', 'Aceleracion de Delta'),
('Theta3*', '2026-03-07', 'Decaimiento temporal'),
('Vega7#', '2026-03-08', 'Sensibilidad a volatilidad'),
('Volume2$', '2026-03-09', 'Fuerza de la tendencia'),
('Order8!', '2026-03-10', 'Instruccion de ejecucion'),
('Block5%', '2026-03-11', 'Transaccion institucional'),
('Whale9&', '2026-03-12', 'Participante de gran capital'),
('Equity4*', '2026-03-13', 'Capital neto de cuenta'),
('Target1#', '2026-03-14', 'Objetivo de beneficio'),
('Signal6$', '2026-03-15', 'Gatillo de entrada'),
('Candle0!', '2026-03-16', 'Representacion de precio'),
('Fibo3%', '2026-03-17', 'Retrocesos de tendencia'),
('MACD7&', '2026-03-18', 'Convergencia de medias'),
('RSI2*', '2026-03-19', 'Indice de fuerza relativa'),
('Trend5#', '2026-03-20', 'Direccion del mercado'),
('Profit9$', '2026-03-21', 'Resultado positivo'),
('Entry8!', '2026-03-22', 'Punto de ejecucion'),
('Volatility4%', '2026-03-23', 'Rango de movimiento'),
('Bunker1&', '2026-03-24', 'Acceso final DonTrading')
ON CONFLICT (code) DO UPDATE SET
    valid_date = EXCLUDED.valid_date,
    trading_concept = EXCLUDED.trading_concept;
