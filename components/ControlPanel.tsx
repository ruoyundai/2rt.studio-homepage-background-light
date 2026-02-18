
import React from 'react';
import { ShaderSettings } from '../types';
import { Palette, Waves, Move, Grid3X3 } from 'lucide-react';

interface ControlPanelProps {
  settings: ShaderSettings;
  onUpdate: (key: keyof ShaderSettings, value: any) => void;
}

const ControlGroup: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-2 text-white/50 text-[10px] tracking-[0.2em] uppercase font-bold px-1">
      {icon}
      <span>{title}</span>
    </div>
    <div className="grid grid-cols-1 gap-4">
      {children}
    </div>
  </div>
);

const SliderField: React.FC<{ label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }> = ({ label, value, min, max, step, onChange }) => (
  <div className="group space-y-2 pointer-events-auto">
    <div className="flex justify-between items-center text-xs text-white/80 font-medium">
      <span>{label}</span>
      <span className="text-white/40 tabular-nums">{value.toFixed(2)}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white transition-all hover:bg-white/20"
    />
  </div>
);

const SelectField: React.FC<{ label: string; value: number; options: { label: string; value: number }[]; onChange: (v: number) => void }> = ({ label, value, options, onChange }) => (
  <div className="space-y-2 pointer-events-auto">
    <div className="text-xs text-white/80 font-medium">{label}</div>
    <div className="flex gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 py-1.5 text-[10px] rounded-lg border transition-all ${
            value === opt.value
              ? 'bg-white text-black border-white'
              : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  </div>
);

export const ControlPanel: React.FC<ControlPanelProps> = ({ settings, onUpdate }) => {
  return (
    <div className="max-w-7xl w-full grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8 p-6 md:p-8 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-2xl pointer-events-auto mx-auto mb-4">
      
      {/* Color Math Section */}
      <ControlGroup title="Color Logic" icon={<Palette className="w-3 h-3" />}>
        <SliderField label="Phase Shift" value={settings.colorPhase} min={0} max={6.28} step={0.01} onChange={(v) => onUpdate('colorPhase', v)} />
        <SliderField label="Intensity" value={settings.colorIntensity} min={0.1} max={2.0} step={0.01} onChange={(v) => onUpdate('colorIntensity', v)} />
        <SliderField label="Brightness" value={settings.brightness} min={-1.0} max={1.0} step={0.01} onChange={(v) => onUpdate('brightness', v)} />
        <SliderField label="Saturation" value={settings.saturation} min={0.0} max={2.0} step={0.01} onChange={(v) => onUpdate('saturation', v)} />
      </ControlGroup>

      {/* Fractal Glass Section */}
      <ControlGroup title="Fractal Glass" icon={<Grid3X3 className="w-3 h-3" />}>
        <SliderField label="Stripes" value={settings.fractalStripes} min={1} max={100} step={1} onChange={(v) => onUpdate('fractalStripes', v)} />
        <SliderField label="Refraction" value={settings.fractalRefraction} min={0} max={5} step={0.1} onChange={(v) => onUpdate('fractalRefraction', v)} />
        <SliderField label="Softness" value={settings.fractalSoftness} min={0} max={0.01} step={0.0001} onChange={(v) => onUpdate('fractalSoftness', v)} />
        <SelectField 
            label="Axis" 
            value={settings.fractalAxis} 
            options={[{label: 'X', value: 0}, {label: 'Y', value: 1}, {label: 'XY', value: 2}]} 
            onChange={(v) => onUpdate('fractalAxis', v)} 
        />
      </ControlGroup>

      {/* Dynamics Section */}
      <ControlGroup title="Dynamics" icon={<Waves className="w-3 h-3" />}>
        <SliderField label="Texture Scale" value={settings.scale} min={0.1} max={5} step={0.05} onChange={(v) => onUpdate('scale', v)} />
        <SliderField label="Color Blur" value={settings.blur} min={0} max={1} step={0.01} onChange={(v) => onUpdate('blur', v)} />
      </ControlGroup>

      {/* Interaction Section */}
      <ControlGroup title="Interaction" icon={<Move className="w-3 h-3" />}>
        <SliderField label="Motion Speed" value={settings.speed} min={0} max={5} step={0.1} onChange={(v) => onUpdate('speed', v)} />
        <SliderField label="Mouse Power" value={settings.mouseInfluence} min={0} max={3} step={0.05} onChange={(v) => onUpdate('mouseInfluence', v)} />
      </ControlGroup>

    </div>
  );
};
