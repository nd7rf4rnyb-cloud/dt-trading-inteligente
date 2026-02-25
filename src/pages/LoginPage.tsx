import { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, ArrowRight, Shield, Clock, Calendar, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { validateCode, getTodayDate, getTodayCode } from '@/lib/codes';
import { getUserIP } from '@/lib/supabase';

interface LoginPageProps {
  onAccessGranted: () => void;
}

// Almacenamiento local de códigos usados
const getUsedCodes = (): string[] => {
  const stored = localStorage.getItem('dt_used_codes');
  return stored ? JSON.parse(stored) : [];
};

const addUsedCode = (code: string) => {
  const used = getUsedCodes();
  if (!used.includes(code)) {
    used.push(code);
    localStorage.setItem('dt_used_codes', JSON.stringify(used));
  }
};

const hasUsedCode = (code: string): boolean => {
  return getUsedCodes().includes(code);
};

export default function LoginPage({ onAccessGranted }: LoginPageProps) {
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [userIP, setUserIP] = useState('');
  const [todayDate, setTodayDate] = useState('');
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const init = async () => {
      const ip = await getUserIP();
      const date = getTodayDate();
      setUserIP(ip);
      setTodayDate(date);
      
      console.log('Fecha hoy:', date);
      console.log('Código de hoy:', getTodayCode());
      
      setIsChecking(false);
    };
    
    init();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code.trim()) {
      toast.error('Ingresa el código de acceso');
      return;
    }

    if (attempts >= 5) {
      toast.error('Demasiados intentos fallidos. Intenta más tarde.');
      return;
    }

    setIsLoading(true);

    // Validar código
    const validation = validateCode(code.trim());
    console.log('Resultado validación:', validation);
    
    if (!validation.valid) {
      setAttempts(prev => prev + 1);
      toast.error(validation.message);
      setIsLoading(false);
      return;
    }

    // Verificar si ya usó este código
    if (hasUsedCode(code.trim())) {
      setAttempts(prev => prev + 1);
      toast.error('Este código ya fue utilizado. Solo se permite un uso por código.');
      setIsLoading(false);
      return;
    }

    // Registrar uso
    addUsedCode(code.trim());

    // Guardar sesión (30 minutos)
    const expiresAt = Date.now() + 30 * 60 * 1000;
    localStorage.setItem('dt_session_expires', expiresAt.toString());

    toast.success(
      <div className="space-y-1">
        <p className="font-bold">¡Acceso concedido!</p>
        <p className="text-sm">Concepto: {validation.concept}</p>
        <p className="text-sm text-yellow-400">30 minutos de acceso</p>
      </div>
    );
    
    onAccessGranted();
    setIsLoading(false);
  };

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#D4AF37]/30 border-t-[#D4AF37] rounded-full animate-spin" />
          <p className="text-[#D4AF37] text-sm">Verificando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 z-0">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: 'url(/trading-bg.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 bg-black/80" />
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-black/90 backdrop-blur-xl border border-[#D4AF37]/30 rounded-3xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[#D4AF37]/30 to-[#00D4FF]/30 border border-[#D4AF37]/50 mb-6">
              <Shield className="w-10 h-10 text-[#D4AF37]" />
            </div>
            
            <div className="flex items-center justify-center gap-3 mb-4">
              <img src="/dt-logo.png" alt="DT" className="w-12 h-12 object-contain" />
              <div className="flex flex-col">
                <span className="text-[#D4AF37] font-light text-xs tracking-[0.3em] uppercase">Trading</span>
                <span className="text-[#D4AF37] font-extralight text-xs tracking-[0.2em] uppercase">Inteligente</span>
              </div>
            </div>

            <h1 className="text-2xl font-bold text-white mb-2">
              Acceso <span className="gradient-text">Restringido</span>
            </h1>
          </div>

          {/* Date Info */}
          <div className="flex items-center justify-center gap-4 mb-6 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-[#D4AF37]" />
              <span>Hoy: {todayDate}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#00D4FF]" />
              <span>30 min</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-gray-300 text-sm font-medium flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#D4AF37]" />
                Código de Acceso
              </label>
              <div className="relative">
                <Input
                  type={showCode ? 'text' : 'password'}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Ingresa el código del día"
                  className="bg-black/50 border-[#D4AF37]/30 text-white placeholder:text-gray-600 focus:border-[#D4AF37] pr-12 text-lg"
                  disabled={isLoading || attempts >= 5}
                  maxLength={20}
                />
                <button
                  type="button"
                  onClick={() => setShowCode(!showCode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#D4AF37]"
                >
                  {showCode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading || attempts >= 5 || !code.trim()}
              className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black font-bold py-6 rounded-xl text-lg"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  Verificando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Acceder <ArrowRight className="w-5 h-5" />
                </span>
              )}
            </Button>
          </form>

          {/* Rules */}
          <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <div className="text-xs text-gray-400 space-y-1">
                <p>• Código válido solo para hoy</p>
                <p>• Un solo uso por código</p>
                <p>• Acceso: 30 minutos</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 pt-6 border-t border-white/10 text-center">
            <div className="flex items-center justify-center gap-2 text-gray-500 text-xs">
              <span className="w-2 h-2 rounded-full bg-[#00ff66] animate-pulse" />
              <span>Sistema protegido</span>
              <span className="mx-2">•</span>
              <span>IP: {userIP || '...'}</span>
            </div>
          </div>

          {/* Attempts */}
          {attempts > 0 && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm text-center">
                Intentos fallidos: {attempts}/5
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
