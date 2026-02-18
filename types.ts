
export interface ShaderSettings {
  // Color Math Controls
  colorPhase: number;
  colorIntensity: number;
  brightness: number;
  saturation: number;
  
  // Dynamics & Interaction
  scale: number;      // 纹理缩放
  blur: number;       // 颜色模糊程度
  speed: number;      // 运动速度
  mouseInfluence: number;

  // Fractal Glass Settings
  fractalStripes: number;
  fractalStrength: number;
  fractalSoftness: number;
  fractalIterations: number;
  fractalAxis: number; // 0: X, 1: Y, 2: Both
  fractalRefraction: number;
}

export interface MousePosition {
  x: number;
  y: number;
}
