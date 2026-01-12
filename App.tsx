
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Thermometer, Wind, Sun, Snowflake, RefreshCw, Sparkles, Droplets, CheckCircle2 } from 'lucide-react';
import { getTemperatureAdvice } from './services/geminiService';
import { TempState, AIAdvice, TEMP_LIMITS, Unit } from './types';

// Components
const TemperatureDisplay = ({ label, value, unit, colorClass, isPrimary }: { label: string, value: string, unit: string, colorClass: string, isPrimary?: boolean }) => (
  <div className={`flex flex-col items-center p-6 bg-white rounded-2xl shadow-sm border transition-all duration-300 ${isPrimary ? 'ring-2 ring-offset-2 ring-current border-transparent shadow-lg scale-105' : 'border-slate-100 opacity-70 hover:opacity-100'}`}>
    <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">{label}</span>
    <div className="flex items-baseline gap-1">
      <span className={`text-4xl font-bold ${colorClass}`}>{value}</span>
      <span className="text-xl font-medium text-slate-500">°{unit}</span>
    </div>
  </div>
);

const App: React.FC = () => {
  const [celsius, setCelsius] = useState<number>(20);
  const [primaryUnit, setPrimaryUnit] = useState<Unit>('C');
  const [advice, setAdvice] = useState<AIAdvice | null>(null);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState<boolean>(false);
  const [lastRequestedTemp, setLastRequestedTemp] = useState<number | null>(null);

  // Constants
  const K_OFFSET = 273.15;
  const K_LIMITS = {
    min: TEMP_LIMITS.min + K_OFFSET,
    max: TEMP_LIMITS.max + K_OFFSET
  };

  const F_LIMITS = {
    min: (TEMP_LIMITS.min * 9/5) + 32,
    max: (TEMP_LIMITS.max * 9/5) + 32
  };

  // Conversions
  const fahrenheitValue = useMemo(() => (celsius * 9/5 + 32), [celsius]);
  const kelvinValue = useMemo(() => celsius + K_OFFSET, [celsius]);
  
  const fahrenheitDisplay = useMemo(() => fahrenheitValue.toFixed(1), [fahrenheitValue]);
  const kelvinDisplay = useMemo(() => kelvinValue.toFixed(1), [kelvinValue]);

  // Color Mapping Logic
  const getThemeColors = (c: number) => {
    if (c <= 0) return { bg: 'bg-blue-50', text: 'text-blue-600', accent: 'blue' };
    if (c <= 15) return { bg: 'bg-cyan-50', text: 'text-cyan-600', accent: 'cyan' };
    if (c <= 25) return { bg: 'bg-emerald-50', text: 'text-emerald-600', accent: 'emerald' };
    if (c <= 35) return { bg: 'bg-orange-50', text: 'text-orange-600', accent: 'orange' };
    return { bg: 'bg-rose-50', text: 'text-rose-600', accent: 'rose' };
  };

  const theme = getThemeColors(celsius);

  // Fetch AI Advice
  const fetchAdvice = useCallback(async (temp: number) => {
    if (temp === lastRequestedTemp) return;
    setIsLoadingAdvice(true);
    const result = await getTemperatureAdvice(temp);
    if (result) {
      setAdvice(result);
      setLastRequestedTemp(temp);
    }
    setIsLoadingAdvice(false);
  }, [lastRequestedTemp]);

  // Debounce API calls
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchAdvice(celsius);
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [celsius, fetchAdvice]);

  const handleCelsiusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCelsius(Number(e.target.value));
  };

  const handleKelvinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const k = Number(e.target.value);
    setCelsius(k - K_OFFSET);
  };

  const handleFahrenheitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = Number(e.target.value);
    setCelsius((f - 32) * 5/9);
  };

  const getIcon = () => {
    if (celsius <= 0) return <Snowflake className="w-8 h-8 text-blue-500" />;
    if (celsius <= 15) return <Wind className="w-8 h-8 text-cyan-500" />;
    if (celsius <= 28) return <Thermometer className="w-8 h-8 text-emerald-500" />;
    if (celsius <= 40) return <Sun className="w-8 h-8 text-orange-500" />;
    return <Droplets className="w-8 h-8 text-rose-500" />;
  };

  const SliderWrapper = ({ 
    unit, 
    label, 
    value, 
    displayValue, 
    min, 
    max, 
    onChange, 
    suffix 
  }: { 
    unit: Unit, 
    label: string, 
    value: number, 
    displayValue: string, 
    min: number, 
    max: number, 
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
    suffix: string
  }) => {
    const isPrimary = primaryUnit === unit;
    return (
      <div className={`relative group p-6 rounded-3xl transition-all duration-500 ${isPrimary ? 'bg-white shadow-xl ring-1 ring-slate-100' : 'opacity-80'}`}>
        <div className="flex justify-between items-end mb-4">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</span>
            {isPrimary && (
              <span className={`text-[10px] font-bold uppercase mt-1 flex items-center gap-1 ${theme.text}`}>
                <CheckCircle2 className="w-3 h-3" /> Active Scale
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-5xl font-black ${theme.text} tracking-tighter ${isPrimary ? 'scale-110' : ''} transition-transform`}>
              {displayValue}
            </span>
            <span className="text-xl font-bold text-slate-300">{suffix}</span>
          </div>
        </div>
        
        <div className="relative h-10 flex items-center">
          <div className="absolute inset-0 h-3 my-auto bg-slate-100 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-300 ${theme.text.replace('text', 'bg')} ${isPrimary ? '' : 'opacity-60'}`}
              style={{ width: `${((value - min) / (max - min)) * 100}%` }}
            />
          </div>
          <input
            type="range"
            min={min}
            max={max}
            step="0.1"
            value={value}
            onChange={onChange}
            className={`absolute inset-0 w-full h-full bg-transparent appearance-none cursor-pointer z-10 ${theme.text}`}
          />
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${theme.bg} transition-colors duration-700 p-4 md:p-8 flex flex-col items-center justify-center`}>
      <div className="max-w-4xl w-full">
        {/* Header */}
        <header className="mb-8 text-center">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-lg mb-6 animate-bounce">
            {getIcon()}
          </div>
          <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-2">
            RT Thermo<span className={theme.text}>Morph</span>
          </h1>
          <p className="text-slate-500 font-medium tracking-wide uppercase text-xs tracking-[0.2em]">Universal Thermal Synchronization</p>
        </header>

        {/* Main Content Card */}
        <main className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white p-8 md:p-12">
          
          {/* Unit Switcher */}
          <div className="flex justify-center mb-10">
            <div className="bg-slate-100/50 p-1.5 rounded-2xl flex gap-1 shadow-inner">
              {(['C', 'F', 'K'] as Unit[]).map((u) => (
                <button
                  key={u}
                  onClick={() => setPrimaryUnit(u)}
                  className={`px-8 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-300 ${
                    primaryUnit === u 
                      ? `bg-white shadow-md ${theme.text} scale-105` 
                      : 'text-slate-400 hover:text-slate-600 hover:bg-white/40'
                  }`}
                >
                  {u === 'C' ? 'Celsius' : u === 'F' ? 'Fahrenheit' : 'Kelvin'}
                </button>
              ))}
            </div>
          </div>

          {/* Triple Slider Section */}
          <div className="space-y-6 mb-16">
            <SliderWrapper 
              unit="C"
              label="Celsius Scale"
              value={celsius}
              displayValue={celsius.toFixed(1)}
              min={TEMP_LIMITS.min}
              max={TEMP_LIMITS.max}
              onChange={handleCelsiusChange}
              suffix="°C"
            />

            <SliderWrapper 
              unit="F"
              label="Fahrenheit Scale"
              value={fahrenheitValue}
              displayValue={fahrenheitDisplay}
              min={F_LIMITS.min}
              max={F_LIMITS.max}
              onChange={handleFahrenheitChange}
              suffix="°F"
            />

            <SliderWrapper 
              unit="K"
              label="Kelvin Scale"
              value={kelvinValue}
              displayValue={kelvinDisplay}
              min={K_LIMITS.min}
              max={K_LIMITS.max}
              onChange={handleKelvinChange}
              suffix="K"
            />
          </div>

          {/* AI Intelligence Panel */}
          <section className={`rounded-3xl p-6 border transition-all duration-500 ${advice ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-50 border-transparent'}`}>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className={`w-5 h-5 ${isLoadingAdvice ? 'animate-pulse text-indigo-400' : 'text-indigo-600'}`} />
              <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Atmospheric Insights</h2>
              {isLoadingAdvice && <RefreshCw className="w-3 h-3 animate-spin text-slate-400 ml-auto" />}
            </div>

            {advice ? (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-700">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Current Sensation</p>
                  <p className="text-lg font-medium text-slate-800 leading-tight">
                    {advice.sensation}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Recommended Attire</p>
                  <p className="text-slate-600 italic">
                    {advice.clothing}
                  </p>
                </div>
              </div>
            ) : (
              <div className="h-24 flex items-center justify-center text-slate-400 text-sm italic">
                {isLoadingAdvice ? 'AI is analyzing the atmosphere...' : 'Adjust the sliders to see AI recommendations'}
              </div>
            )}
          </section>
        </main>

        <footer className="mt-8 text-center text-slate-400 text-sm font-medium">
          Built with Gemini AI &middot; Advanced Thermal Tri-Sync
        </footer>
      </div>
    </div>
  );
};

export default App;
