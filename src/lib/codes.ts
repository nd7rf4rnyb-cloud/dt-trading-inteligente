// Códigos de acceso - Sistema completamente local
export const ACCESS_CODES: Record<string, { code: string; concept: string }> = {
  '2026-02-24': { code: 'Alpha8#', concept: 'Rendimiento excedente' },
  '2026-02-25': { code: 'Liquidez3$', concept: 'Disponibilidad de contrapartida' },
  '2026-02-26': { code: 'Spread7!', concept: 'Diferencial de precios' },
  '2026-02-27': { code: 'Hedge1%', concept: 'Cobertura de riesgo' },
  '2026-02-28': { code: 'Pivot9&', concept: 'Punto de giro del mercado' },
  '2026-03-01': { code: 'Scalp2*', concept: 'Operativa de alta frecuencia' },
  '2026-03-02': { code: 'Bullish5#', concept: 'Sentimiento alcista' },
  '2026-03-03': { code: 'Bearish4$', concept: 'Sentimiento bajista' },
  '2026-03-04': { code: 'Margin6!', concept: 'Apalancamiento operativo' },
  '2026-03-05': { code: 'Delta0%', concept: 'Sensibilidad de opción' },
  '2026-03-06': { code: 'Gamma1&', concept: 'Aceleración de Delta' },
  '2026-03-07': { code: 'Theta3*', concept: 'Decaimiento temporal' },
  '2026-03-08': { code: 'Vega7#', concept: 'Sensibilidad a volatilidad' },
  '2026-03-09': { code: 'Volume2$', concept: 'Fuerza de la tendencia' },
  '2026-03-10': { code: 'Order8!', concept: 'Instrucción de ejecución' },
  '2026-03-11': { code: 'Block5%', concept: 'Transacción institucional' },
  '2026-03-12': { code: 'Whale9&', concept: 'Participante de gran capital' },
  '2026-03-13': { code: 'Equity4*', concept: 'Capital neto de cuenta' },
  '2026-03-14': { code: 'Target1#', concept: 'Objetivo de beneficio' },
  '2026-03-15': { code: 'Signal6$', concept: 'Gatillo de entrada' },
  '2026-03-16': { code: 'Candle0!', concept: 'Representación de precio' },
  '2026-03-17': { code: 'Fibo3%', concept: 'Retrocesos de tendencia' },
  '2026-03-18': { code: 'MACD7&', concept: 'Convergencia de medias' },
  '2026-03-19': { code: 'RSI2*', concept: 'Índice de fuerza relativa' },
  '2026-03-20': { code: 'Trend5#', concept: 'Dirección del mercado' },
  '2026-03-21': { code: 'Profit9$', concept: 'Resultado positivo' },
  '2026-03-22': { code: 'Entry8!', concept: 'Punto de ejecución' },
  '2026-03-23': { code: 'Volatility4%', concept: 'Rango de movimiento' },
  '2026-03-24': { code: 'Bunker1&', concept: 'Acceso final DonTrading' },
};

// Obtener fecha actual en formato YYYY-MM-DD
export function getTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Validar código
export function validateCode(inputCode: string): {
  valid: boolean;
  message: string;
  concept?: string;
} {
  const today = getTodayDate();
  const todayData = ACCESS_CODES[today];

  console.log('Validando código:', inputCode);
  console.log('Fecha hoy:', today);
  console.log('Datos de hoy:', todayData);

  if (!todayData) {
    return { valid: false, message: 'No hay código disponible para hoy' };
  }

  if (inputCode.trim() !== todayData.code) {
    return { valid: false, message: 'Código incorrecto' };
  }

  return {
    valid: true,
    message: 'Código válido',
    concept: todayData.concept,
  };
}

// Obtener código de hoy
export function getTodayCode(): { code: string; concept: string } | null {
  const today = getTodayDate();
  return ACCESS_CODES[today] || null;
}
