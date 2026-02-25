import { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';

export default function MusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.25);
  const [showVolume, setShowVolume] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasAttemptedRef = useRef(false);

  useEffect(() => {
    // Create audio element
    audioRef.current = new Audio('/loop-groove.mp3');
    audioRef.current.loop = true;
    audioRef.current.volume = volume;

    // Try to autoplay
    const attemptAutoplay = async () => {
      if (hasAttemptedRef.current) return;
      hasAttemptedRef.current = true;
      
      try {
        if (audioRef.current) {
          await audioRef.current.play();
          setIsPlaying(true);
        }
      } catch (err) {
        // Autoplay blocked - will retry on user interaction
        console.log('Autoplay blocked, waiting for interaction');
      }
    };

    // Attempt immediately
    attemptAutoplay();

    // Also attempt on first user interaction
    const handleInteraction = () => {
      if (audioRef.current && !isPlaying) {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {});
      }
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('touchstart', handleInteraction);
    };

    document.addEventListener('click', handleInteraction, { once: true });
    document.addEventListener('touchstart', handleInteraction, { once: true });

    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('touchstart', handleInteraction);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (newVolume > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div 
        className="flex items-center gap-2 bg-black/80 backdrop-blur-md border border-[#D4AF37]/50 rounded-full px-3 py-2 transition-all hover:bg-black/90"
        onMouseEnter={() => setShowVolume(true)}
        onMouseLeave={() => setShowVolume(false)}
      >
        {/* Music icon with pulse */}
        <div className="relative">
          <Music className="w-4 h-4 text-[#D4AF37]" />
          {isPlaying && !isMuted && (
            <>
              <span className="absolute inset-0 w-4 h-4 bg-[#D4AF37]/50 rounded-full animate-ping" />
              <span className="absolute -inset-1 w-6 h-6 bg-[#D4AF37]/30 rounded-full animate-pulse" />
            </>
          )}
        </div>

        {/* Playing indicator */}
        {isPlaying && !isMuted && (
          <div className="flex items-center gap-0.5 h-3">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="w-0.5 bg-gradient-to-t from-[#D4AF37] to-[#00D4FF] rounded-full animate-music-bar"
                style={{
                  height: `${Math.random() * 10 + 3}px`,
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: `${0.4 + Math.random() * 0.3}s`
                }}
              />
            ))}
          </div>
        )}

        {/* Mute button */}
        <button
          onClick={toggleMute}
          className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all ml-1"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-3.5 h-3.5 text-gray-400" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-[#D4AF37]" />
          )}
        </button>

        {/* Volume slider - shows on hover */}
        {showVolume && (
          <div className="w-20 animate-fade-in">
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #D4AF37 0%, #D4AF37 ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.2) ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.2) 100%)`
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
