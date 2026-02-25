import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { toast } from 'sonner';
import Navbar from './components/Navbar';
import MusicPlayer from './components/MusicPlayer';
import LoginPage from './pages/LoginPage';
import VIPFormPage from './pages/VIPFormPage';
import HeroSection from './sections/HeroSection';
import PoweredBySection from './sections/PoweredBySection';
import FeaturesSection from './sections/FeaturesSection';
import WhyGoDarkSection from './sections/WhyGoDarkSection';
import AboutSection from './sections/AboutSection';
import Footer from './sections/Footer';
import './App.css';

// Background component
const Background = () => (
  <>
    <div 
      className="fixed inset-0 z-0"
      style={{
        backgroundImage: 'url(/trading-bg.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        backgroundRepeat: 'no-repeat',
      }}
    />
    <div className="fixed inset-0 z-0 bg-black/40" />
    <div className="fixed inset-0 z-0 circuit-overlay opacity-50" />
    <div className="fixed inset-0 z-0 pointer-events-none">
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute w-1.5 h-1.5 bg-[#D4AF37]/40 rounded-full animate-twinkle"
          style={{
            left: `${10 + (i * 8)}%`,
            top: `${15 + (i * 6)}%`,
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
    <div className="fixed inset-0 z-0 data-stream opacity-30 pointer-events-none" />
    <div className="fixed inset-0 z-0 bg-gradient-to-b from-black/30 via-transparent to-black/60" />
  </>
);

const HomePage = () => (
  <>
    <main className="relative z-10">
      <HeroSection />
      <PoweredBySection />
      <FeaturesSection />
      <WhyGoDarkSection />
      <AboutSection />
    </main>
    <Footer />
  </>
);

// Verificar si hay sesión activa
const checkSession = (): boolean => {
  const expires = localStorage.getItem('dt_session_expires');
  if (!expires) return false;
  return Date.now() < parseInt(expires);
};

// Formatear tiempo restante
const formatTime = (ms: number): string => {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);

  // Verificar sesión al cargar
  useEffect(() => {
    const hasSession = checkSession();
    setIsAuthenticated(hasSession);
    
    if (hasSession) {
      const expires = parseInt(localStorage.getItem('dt_session_expires') || '0');
      setTimeRemaining(expires - Date.now());
    }
    
    setIsChecking(false);
  }, []);

  // Contador regresivo
  useEffect(() => {
    if (!isAuthenticated || timeRemaining === null) return;

    const interval = setInterval(() => {
      const expires = parseInt(localStorage.getItem('dt_session_expires') || '0');
      const remaining = expires - Date.now();
      
      if (remaining <= 0) {
        clearInterval(interval);
        localStorage.removeItem('dt_session_expires');
        setIsAuthenticated(false);
        toast.info('Tu sesión ha expirado.');
      } else {
        setTimeRemaining(remaining);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isAuthenticated, timeRemaining]);

  const handleAccessGranted = () => {
    const expires = parseInt(localStorage.getItem('dt_session_expires') || '0');
    setTimeRemaining(expires - Date.now());
    setIsAuthenticated(true);
  };

  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-12 h-12 border-4 border-[#D4AF37]/30 border-t-[#D4AF37] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen text-white overflow-x-hidden relative">
        {!isAuthenticated ? (
          <LoginPage onAccessGranted={handleAccessGranted} />
        ) : (
          <>
            <Background />
            <Navbar />
            
            {/* Timer */}
            {timeRemaining !== null && timeRemaining > 0 && (
              <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50">
                <div className="bg-black/80 backdrop-blur-md border border-[#D4AF37]/50 rounded-full px-4 py-2 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#00ff66] animate-pulse" />
                  <span className="text-xs text-gray-300">Sesión:</span>
                  <span className="text-sm font-mono text-[#D4AF37]">
                    {formatTime(timeRemaining)}
                  </span>
                </div>
              </div>
            )}
            
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/vip-form" element={<VIPFormPage />} />
            </Routes>
            <MusicPlayer />
            <Toaster position="top-center" />
          </>
        )}
      </div>
    </Router>
  );
}

export default App;
