
import React, { useState } from 'react';
import { ShaderCanvas } from './components/ShaderCanvas';
import { ShaderSettings } from './types';

const App: React.FC = () => {
  // We keep the settings state to provide default values to the shader,
  // but we remove the UI controls for them.
  const [settings] = useState<ShaderSettings>({
    // Initial color math parameters
    colorPhase: 0.0,
    colorIntensity: 1.0,
    brightness: 0.0,
    saturation: 1.0,
    
    // Dynamic parameters
    scale: 0.95,
    blur: 0.0,
    speed: 0.5,
    mouseInfluence: 1.0,

    // Fractal Glass default values
    fractalStripes: 90.0,
    fractalStrength: 1.0,
    fractalSoftness: 0.0,
    fractalIterations: 5.0,
    fractalAxis: 0.0,
    fractalRefraction: 5.0,
  });

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black">
      {/* Background Shader - Pure visual experience without controls */}
      <div className="absolute inset-0 z-0">
        <ShaderCanvas settings={settings} />
      </div>
    </div>
  );
};

export default App;
