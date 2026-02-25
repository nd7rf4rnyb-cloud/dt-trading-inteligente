import { createClient } from '@supabase/supabase-js';
import { validateCode, getTodayDate } from './codes';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Verificar si tenemos credenciales válidas
const hasValidCredentials = supabaseUrl && supabaseAnonKey && 
  !supabaseUrl.includes('tu-proyecto') && 
  !supabaseAnonKey.includes('tu-anon-key');

export const supabase = hasValidCredentials 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Tipos
export interface VipApplication {
  id?: string;
  nombres: string;
  apellido_paterno: string;
  apellido_materno: string;
  email: string;
  country_code: string;
  telefono: string;
  wallet_address: string;
  plan_selected: '100' | '300';
  status: 'pending' | 'verified' | 'rejected';
  transaction_receipt_url?: string;
  created_at?: string;
}

// Obtener IP del usuario
export async function getUserIP(): Promise<string> {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch {
    return 'unknown';
  }
}

// Validar código - primero local, luego Supabase si está disponible
export async function validateAccessCode(code: string): Promise<{
  valid: boolean;
  message: string;
  concept?: string;
}> {
  // Siempre validar localmente primero
  const localValidation = validateCode(code);
  
  if (!localValidation.valid) {
    return localValidation;
  }

  // Si Supabase está disponible, también verificar allí
  if (supabase) {
    try {
      const today = getTodayDate();
      const { data, error } = await supabase
        .from('access_codes')
        .select('*')
        .eq('code', code)
        .eq('valid_date', today)
        .eq('is_active', true)
        .single();

      if (error || !data) {
        console.log('Código no encontrado en Supabase, usando validación local');
      }
    } catch (e) {
      console.log('Error de Supabase, usando validación local');
    }
  }

  return localValidation;
}

// Verificar si la IP ya usó un código hoy
export async function checkIPAlreadyUsed(code: string, ip: string): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { data, error } = await supabase
      .from('code_usage')
      .select('*')
      .eq('code', code)
      .eq('ip_address', ip)
      .eq('is_active', true);

    if (error) {
      console.error('Error checking IP usage:', error);
      return false;
    }

    return data && data.length > 0;
  } catch (e) {
    console.log('Error de Supabase al verificar IP');
    return false;
  }
}

// Verificar si hay un acceso activo para esta IP
export async function checkActiveAccess(ip: string): Promise<{
  hasAccess: boolean;
  expiresAt?: string;
  code?: string;
}> {
  if (!supabase) return { hasAccess: false };

  try {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('code_usage')
      .select('*')
      .eq('ip_address', ip)
      .eq('is_active', true)
      .gt('expires_at', now)
      .order('used_at', { ascending: false })
      .limit(1)
      .single();

    if (error || !data) {
      return { hasAccess: false };
    }

    return {
      hasAccess: true,
      expiresAt: data.expires_at,
      code: data.code
    };
  } catch (e) {
    return { hasAccess: false };
  }
}

// Registrar uso del código
export async function registerCodeUsage(
  code: string, 
  ip: string,
  userAgent?: string
): Promise<{ success: boolean; expiresAt?: string; error?: string }> {
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  if (!supabase) {
    // Sin Supabase, solo retornar éxito local
    return { success: true, expiresAt };
  }

  try {
    const { data, error } = await supabase
      .from('code_usage')
      .insert({
        code,
        ip_address: ip,
        expires_at: expiresAt,
        is_active: true,
        user_agent: userAgent || navigator.userAgent
      })
      .select('expires_at')
      .single();

    if (error) {
      console.error('Error registering code usage:', error);
      // Aún así permitir el acceso
      return { success: true, expiresAt };
    }

    return {
      success: true,
      expiresAt: data.expires_at
    };
  } catch (e) {
    console.log('Error de Supabase al registrar, permitiendo acceso local');
    return { success: true, expiresAt };
  }
}

// Guardar aplicación VIP
export async function saveVipApplication(application: VipApplication): Promise<{ success: boolean; error?: string }> {
  if (!supabase) {
    return { success: false, error: 'Supabase no configurado' };
  }

  try {
    const { error } = await supabase
      .from('vip_applications')
      .insert(application);

    if (error) {
      if (error.code === '23505') {
        return { success: false, error: 'Este email ya está registrado' };
      }
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (e) {
    return { success: false, error: 'Error de conexión' };
  }
}

// Subir imagen
export async function uploadImage(file: File, applicationId: string): Promise<string | null> {
  if (!supabase) return null;

  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${applicationId}_${Date.now()}.${fileExt}`;
    const filePath = `transactions/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('vip-receipts')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('Error uploading image:', uploadError);
      return null;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('vip-receipts')
      .getPublicUrl(filePath);

    return publicUrl;
  } catch (e) {
    console.error('Error uploading image:', e);
    return null;
  }
}
