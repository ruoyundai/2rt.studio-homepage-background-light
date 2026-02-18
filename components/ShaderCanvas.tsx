
import React, { useEffect, useRef } from 'react';
import { ShaderSettings } from '../types';

interface ShaderCanvasProps {
  settings: ShaderSettings;
}

const vertexShaderSource = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentShaderSource = `
  precision highp float;
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  
  // Math Color Controls
  uniform float u_colorPhase;
  uniform float u_colorIntensity;
  uniform float u_brightness;
  uniform float u_saturation;
  
  // Dynamic Parameters
  uniform float u_scale;
  uniform float u_blur;
  uniform float u_speed;
  uniform float u_mouseInfluence;

  // Fractal Glass Uniforms
  uniform float u_fractalStripes;
  uniform float u_fractalStrength;
  uniform float u_fractalSoftness;
  uniform float u_fractalIterations;
  uniform float u_fractalAxis;
  uniform float u_fractalRefraction;

  // Grayscale helper for saturation
  vec3 saturate(vec3 rgb, float adjustment) {
    const vec3 W = vec3(0.2125, 0.7154, 0.0721);
    vec3 intensity = vec3(dot(rgb, W));
    return mix(intensity, rgb, adjustment);
  }

  vec3 generateMathFluid(vec2 fragCoord, vec2 mouseNorm) {
    float mr = min(u_resolution.x, u_resolution.y);
    
    // 1. Texture Scale: 应用缩放
    vec2 uv = ((fragCoord * 2.0 - u_resolution.xy) / mr) * u_scale;

    // 2. Motion Speed: 应用运动速度
    float d = -u_time * 0.5 * u_speed;
    float a = 0.0;
    
    // 用户提供的核心 8 层叠加数学逻辑 (完全拷贝)
    for (float i = 0.0; i < 8.0; ++i) {
        a += cos(i - d - a * uv.x);
        d += sin(uv.y * i + a);
    }
    d += u_time * 0.5 * u_speed;
    
    // 3. Mouse Interaction: 鼠标影响颜色偏移
    float m = (mouseNorm.x + mouseNorm.y) * u_mouseInfluence * 5.0;
    float phase = u_colorPhase + m;

    // 用户提供的颜色生成公式 (完全拷贝并集成控制参数)
    // 我们在 cos 内部加入 phase，在外部加入 intensity 和 brightness
    vec3 colVec = vec3(cos(uv * vec2(d, a) + phase) * 0.6 + 0.4, cos(a + d + phase) * 0.5 + 0.5);
    vec3 finalCol = cos(colVec * cos(vec3(d, a, 2.5) + phase) * 0.5 + 0.5);
    
    // 应用颜色控制参数
    finalCol = finalCol * u_colorIntensity + u_brightness;
    finalCol = saturate(finalCol, u_saturation);

    // 4. Blur: 通过平滑混合降低高频对比度来模拟模糊效果
    if (u_blur > 0.01) {
        float b = u_blur * 0.8;
        vec3 avg = vec3(dot(finalCol, vec3(0.333)));
        finalCol = mix(finalCol, avg, b);
    }

    return finalCol;
  }

  // Fractal Glass 效果
  float displacement(float x, float num_stripes, float strength) {
      float modulus = 1.0 / num_stripes;
      return mod(x, modulus) * strength;
  }

  float fractal_glass_func(float x) {
      float d = 0.0;
      for (int i = -10; i <= 10; i++) {
         if (abs(float(i)) > u_fractalIterations) continue;
         d += displacement(x + float(i) * u_fractalSoftness, u_fractalStripes, u_fractalStrength);
      }
      float count = 2.0 * u_fractalIterations + 1.0;
      d = (d / count) * u_fractalRefraction;
      return x + d;
  }

  void main() {
    vec2 fragCoord = gl_FragCoord.xy;
    vec2 mouseNorm = (u_mouse / u_resolution.xy) - 0.5;

    // 应用折射玻璃层
    vec2 refractedUV = fragCoord / u_resolution.xy;
    if (u_fractalAxis < 0.5) {
        refractedUV.x = fractal_glass_func(refractedUV.x);
    } else if (u_fractalAxis < 1.5) {
        refractedUV.y = fractal_glass_func(refractedUV.y);
    } else {
        refractedUV.x = fractal_glass_func(refractedUV.x);
        refractedUV.y = fractal_glass_func(refractedUV.y);
    }

    vec3 color = generateMathFluid(refractedUV * u_resolution.xy, mouseNorm);
    gl_FragColor = vec4(color, 1.0);
  }
`;

export const ShaderCanvas: React.FC<ShaderCanvasProps> = ({ settings }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);
  const mouseRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl');
    if (!gl) return;

    const createShader = (gl: WebGLRenderingContext, type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const program = gl.createProgram();
    if (!program) return;
    const vs = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vs || !fs) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    const posAttrib = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(posAttrib);
    gl.vertexAttribPointer(posAttrib, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      time: gl.getUniformLocation(program, 'u_time'),
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      mouse: gl.getUniformLocation(program, 'u_mouse'),
      colorPhase: gl.getUniformLocation(program, 'u_colorPhase'),
      colorIntensity: gl.getUniformLocation(program, 'u_colorIntensity'),
      brightness: gl.getUniformLocation(program, 'u_brightness'),
      saturation: gl.getUniformLocation(program, 'u_saturation'),
      scale: gl.getUniformLocation(program, 'u_scale'),
      blur: gl.getUniformLocation(program, 'u_blur'),
      speed: gl.getUniformLocation(program, 'u_speed'),
      mouseInfluence: gl.getUniformLocation(program, 'u_mouseInfluence'),
      fractalStripes: gl.getUniformLocation(program, 'u_fractalStripes'),
      fractalStrength: gl.getUniformLocation(program, 'u_fractalStrength'),
      fractalSoftness: gl.getUniformLocation(program, 'u_fractalSoftness'),
      fractalIterations: gl.getUniformLocation(program, 'u_fractalIterations'),
      fractalAxis: gl.getUniformLocation(program, 'u_fractalAxis'),
      fractalRefraction: gl.getUniformLocation(program, 'u_fractalRefraction'),
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    window.addEventListener('resize', resize);
    resize();

    const render = (time: number) => {
      gl.uniform1f(uniforms.time, time * 0.001);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform2f(uniforms.mouse, mouseRef.current.x, canvas.height - mouseRef.current.y);
      gl.uniform1f(uniforms.colorPhase, settings.colorPhase);
      gl.uniform1f(uniforms.colorIntensity, settings.colorIntensity);
      gl.uniform1f(uniforms.brightness, settings.brightness);
      gl.uniform1f(uniforms.saturation, settings.saturation);
      gl.uniform1f(uniforms.scale, settings.scale);
      gl.uniform1f(uniforms.blur, settings.blur);
      gl.uniform1f(uniforms.speed, settings.speed);
      gl.uniform1f(uniforms.mouseInfluence, settings.mouseInfluence);
      gl.uniform1f(uniforms.fractalStripes, settings.fractalStripes);
      gl.uniform1f(uniforms.fractalStrength, settings.fractalStrength);
      gl.uniform1f(uniforms.fractalSoftness, settings.fractalSoftness);
      gl.uniform1f(uniforms.fractalIterations, settings.fractalIterations);
      gl.uniform1f(uniforms.fractalAxis, settings.fractalAxis);
      gl.uniform1f(uniforms.fractalRefraction, settings.fractalRefraction);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      requestRef.current = requestAnimationFrame(render);
    };
    requestRef.current = requestAnimationFrame(render);
    
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [settings]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
};
