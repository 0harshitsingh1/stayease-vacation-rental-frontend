import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { DestinationItem } from '../../data/destinations';

interface Hero3DSceneProps {
  destinations: DestinationItem[];
  loopPosRef: React.MutableRefObject<number>;
  skyPhaseRef: React.MutableRefObject<number>;
  ambientActive: boolean;
  isActive: boolean;
  onSelectCity: (city: string) => void;
  onHoverCity?: (city: string | null) => void;
}

const CARD_W = 1.92;
const CARD_H = 3.2; // exact 3:5 vertical ratio
const WATER_Y = -1.28;

function buildRoundedCardTexture(
  img: HTMLImageElement,
  numberLabel: string,
  cityName: string,
): THREE.CanvasTexture {
  // Crisp HiDPI 3:5 canvas so photos stay original, sharp & natural in 3D
  const W = 720;
  const H = 1200;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const imgRatio = img.width / Math.max(1, img.height);
    const canvasRatio = W / H;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;
    if (imgRatio > canvasRatio) {
      sw = img.height * canvasRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / canvasRatio;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);

    // Whisper-light feathered lower scrim only (bottom ~20%) so original photo breathes untouched
    const botGrad = ctx.createLinearGradient(0, H - 250, 0, H);
    botGrad.addColorStop(0, 'rgba(8, 10, 18, 0)');
    botGrad.addColorStop(0.58, 'rgba(8, 10, 18, 0.28)');
    botGrad.addColorStop(1, 'rgba(8, 10, 18, 0.62)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, H - 250, W, 250);

    // Minimal frosted glass number chip at top-left (no dark top bar over skies!)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(42, 42, 104, 58, 29);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.font = '600 32px Inter, -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numberLabel, 94, 72);

    // Clean modern editorial city title
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 64px "Plus Jakarta Sans", Inter, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 2;
    ctx.fillText(cityName, 44, H - 48, W - 88);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function buildSceneWordTexture(label: string): THREE.CanvasTexture {
  const W = 2048;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, W, H);
    const text = label.replace(/,.*/, '').trim().toUpperCase();
    // Auto-scale font size so short and long city names both look monumental
    const baseSize = text.length <= 5 ? 360 : text.length <= 8 ? 290 : 225;
    ctx.font = `800 ${baseSize}px "Sora", "Plus Jakarta Sans", Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Horizontal fit safeguard
    const metrics = ctx.measureText(text);
    const maxW = W - 120;
    const scaleX = metrics.width > maxW ? maxW / metrics.width : 1;

    ctx.save();
    ctx.translate(W / 2, H / 2 + 12);
    ctx.scale(scaleX, 1);

    // Subtle luminous glass fill
    const fillGrad = ctx.createLinearGradient(0, -180, 0, 180);
    fillGrad.addColorStop(0, 'rgba(255, 255, 255, 0.20)');
    fillGrad.addColorStop(0.52, 'rgba(255, 255, 255, 0.08)');
    fillGrad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
    ctx.fillStyle = fillGrad;
    ctx.fillText(text, 0, 0);

    // Crisp architectural hollow outline stroke
    ctx.lineWidth = 4.5 / Math.max(0.5, scaleX);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.strokeText(text, 0, 0);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Giant editorial typography placed INSIDE the 3D scene between the front cards
 * (z = 1.0) and the receding fan (z < -2.2), so cards weave right through the word.
 */
function SceneTypography3D({
  destinations,
  loopPosRef,
  ambientActive,
}: {
  destinations: DestinationItem[];
  loopPosRef: React.MutableRefObject<number>;
  ambientActive: boolean;
}) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const { pointer } = useThree();
  const texturesRef = useRef<Map<string, THREE.CanvasTexture>>(new Map());
  const curIdxRef = useRef(0);
  const prevIdxRef = useRef(0);
  const fadeRef = useRef(1);
  const curTint = useMemo(
    () => new THREE.Color(destinations[0]?.ambient.accent ?? '#f6b394'),
    [destinations],
  );
  const timeRef = useRef(0);

  const getWordTex = (idx: number) => {
    const item = destinations[((idx % destinations.length) + destinations.length) % destinations.length];
    const cached = texturesRef.current.get(item.id);
    if (cached) return cached;
    const created = buildSceneWordTexture(item.name);
    texturesRef.current.set(item.id, created);
    return created;
  };

  const uniforms = useMemo(
    () => ({
      uTexCur: { value: getWordTex(0) },
      uTexPrev: { value: getWordTex(0) },
      uFade: { value: 1 },
      uTint: { value: new THREE.Color(destinations[0]?.ambient.accent ?? '#f6b394') },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [destinations],
  );

  useEffect(() => {
    const map = texturesRef.current;
    return () => {
      map.forEach((tex) => tex.dispose());
      map.clear();
    };
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (ambientActive) timeRef.current += delta;

    const count = destinations.length;
    const frontIdx =
      ((Math.floor(loopPosRef.current + 0.98) % count) + count) % count;

    if (frontIdx !== curIdxRef.current) {
      prevIdxRef.current = curIdxRef.current;
      curIdxRef.current = frontIdx;
      fadeRef.current = 0;
      if (matRef.current) {
        matRef.current.uniforms.uTexPrev.value = getWordTex(prevIdxRef.current);
        matRef.current.uniforms.uTexCur.value = getWordTex(curIdxRef.current);
      }
    }

    fadeRef.current = Math.min(1, fadeRef.current + delta * 3.2);
    const smoothFade = fadeRef.current * fadeRef.current * (3 - 2 * fadeRef.current);

    const targetTint = new THREE.Color(destinations[curIdxRef.current].ambient.accent);
    curTint.lerp(targetTint, Math.min(1, delta * 3.5));

    if (matRef.current) {
      matRef.current.uniforms.uFade.value = smoothFade;
      matRef.current.uniforms.uTint.value.copy(curTint);
    }

    if (meshRef.current) {
      // Gentle opposite parallax gives deep multi-plane 3D separation
      const driftX = ambientActive ? Math.sin(timeRef.current * 0.35) * 0.16 : 0;
      const driftY = ambientActive ? Math.cos(timeRef.current * 0.28) * 0.06 : 0;
      meshRef.current.position.x = THREE.MathUtils.lerp(
        meshRef.current.position.x,
        1.15 - pointer.x * 0.42 + driftX,
        Math.min(1, delta * 3.8),
      );
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        1.48 - pointer.y * 0.18 + driftY,
        Math.min(1, delta * 3.8),
      );
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={[1.15, 1.48, -2.15]}
      rotation={[0, -0.05, 0]}
      renderOrder={3}
    >
      <planeGeometry args={[12.8, 3.2]} />
      <shaderMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform sampler2D uTexCur;
          uniform sampler2D uTexPrev;
          uniform float uFade;
          uniform vec3 uTint;
          varying vec2 vUv;

          void main() {
            vec2 curUv = vec2(vUv.x - (1.0 - uFade) * 0.035, vUv.y);
            vec2 prevUv = vec2(vUv.x + uFade * 0.035, vUv.y);
            vec4 cur = texture2D(uTexCur, curUv);
            vec4 prev = texture2D(uTexPrev, prevUv);

            vec4 mixed = prev * (1.0 - uFade) + cur * uFade;
            if (mixed.a < 0.01) discard;

            // Blend clean frosted white with subtle active-photo accent glow
            vec3 col = mix(vec3(1.0, 0.98, 1.0), uTint, 0.28);
            // Soft horizontal edge fade so letters dissolve gently toward left headline
            float edgeFade = smoothstep(0.02, 0.26, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
            gl_FragColor = vec4(col, mixed.a * edgeFade * 0.92);
          }
        `}
      />
    </mesh>
  );
}

/**
 * Modern luxury studio aurora mesh backdrop + subtle reflective obsidian glass floor.
 * Replaces flat mountain silhouettes with smooth flowing light gradients & anti-banding grain.
 */
function ModernBackdrop({
  destinations,
  loopPosRef,
  skyPhaseRef,
  ambientActive,
}: {
  destinations: DestinationItem[];
  loopPosRef: React.MutableRefObject<number>;
  skyPhaseRef: React.MutableRefObject<number>;
  ambientActive: boolean;
}) {
  const bgMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const floorMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const timeRef = useRef(0);

  // Pre-parse all 20 photo palettes into Three.Color objects for zero-GC smooth blending
  const palettes = useMemo(
    () =>
      destinations.map((d) => ({
        primary: new THREE.Color(d.ambient.primary),
        secondary: new THREE.Color(d.ambient.secondary),
        accent: new THREE.Color(d.ambient.accent),
      })),
    [destinations],
  );

  const curPrimary = useMemo(() => palettes[0].primary.clone(), [palettes]);
  const curSecondary = useMemo(() => palettes[0].secondary.clone(), [palettes]);
  const curAccent = useMemo(() => palettes[0].accent.clone(), [palettes]);

  const bgUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPhase: { value: 0 },
      uPrimary: { value: palettes[0].primary.clone() },
      uSecondary: { value: palettes[0].secondary.clone() },
      uAccent: { value: palettes[0].accent.clone() },
    }),
    [palettes],
  );

  const floorUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPhase: { value: 0 },
      uPrimary: { value: palettes[0].primary.clone() },
      uSecondary: { value: palettes[0].secondary.clone() },
      uAccent: { value: palettes[0].accent.clone() },
    }),
    [palettes],
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (ambientActive) {
      timeRef.current += delta;
    }
    const phase = ((skyPhaseRef.current % 1) + 1) % 1;

    // Smoothly blend ambient background color to the active front photo
    const count = palettes.length;
    const activeIdx =
      ((Math.round(loopPosRef.current) % count) + count) % count;
    const target = palettes[activeIdx];
    const blendSpeed = Math.min(1, delta * 3.8);
    curPrimary.lerp(target.primary, blendSpeed);
    curSecondary.lerp(target.secondary, blendSpeed);
    curAccent.lerp(target.accent, blendSpeed);

    if (bgMatRef.current) {
      bgMatRef.current.uniforms.uTime.value = timeRef.current;
      bgMatRef.current.uniforms.uPhase.value = phase;
      bgMatRef.current.uniforms.uPrimary.value.copy(curPrimary);
      bgMatRef.current.uniforms.uSecondary.value.copy(curSecondary);
      bgMatRef.current.uniforms.uAccent.value.copy(curAccent);
    }
    if (floorMatRef.current) {
      floorMatRef.current.uniforms.uTime.value = timeRef.current;
      floorMatRef.current.uniforms.uPhase.value = phase;
      floorMatRef.current.uniforms.uPrimary.value.copy(curPrimary);
      floorMatRef.current.uniforms.uSecondary.value.copy(curSecondary);
      floorMatRef.current.uniforms.uAccent.value.copy(curAccent);
    }
  });

  return (
    <group>
      {/* Full-screen modern obsidian + drifting coral/indigo/cyan aurora shader */}
      <mesh position={[0, 3.2, -32]}>
        <planeGeometry args={[96, 52]} />
        <shaderMaterial
          ref={bgMatRef}
          depthWrite={false}
          uniforms={bgUniforms}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform float uTime;
            uniform float uPhase;
            uniform vec3 uPrimary;
            uniform vec3 uSecondary;
            uniform vec3 uAccent;
            varying vec2 vUv;

            float hash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
            }

            void main() {
              vec2 uv = vUv;
              float angle = uPhase * 6.2831853;

              // Deep modern obsidian base softly tinted by the active photo's dark mood
              vec3 baseTop = mix(vec3(0.032, 0.038, 0.068), uSecondary * 0.24, 0.55);
              vec3 baseBot = mix(vec3(0.042, 0.048, 0.082), uPrimary * 0.14, 0.45);
              vec3 col = mix(baseBot, baseTop, smoothstep(0.0, 1.0, uv.y));

              // Smoothly drifting luminous mesh orbs driven by the active photo's colors
              vec2 p1 = vec2(0.72 + sin(angle) * 0.11, 0.60 + cos(angle * 0.8) * 0.08);
              vec2 p2 = vec2(0.24 + cos(angle * 0.9) * 0.10, 0.76 + sin(angle) * 0.07);
              vec2 p3 = vec2(0.55 + sin(angle + 2.1) * 0.12, 0.34 + cos(angle * 1.1) * 0.08);
              vec2 p4 = vec2(0.84 + cos(angle + 1.2) * 0.06, 0.28 + sin(angle * 0.7) * 0.06);

              float d1 = exp(-pow(length((uv - p1) * vec2(1.4, 1.0)) * 2.05, 2.0));
              float d2 = exp(-pow(length((uv - p2) * vec2(1.3, 1.0)) * 2.20, 2.0));
              float d3 = exp(-pow(length((uv - p3) * vec2(1.45, 1.0)) * 2.35, 2.0));
              float d4 = exp(-pow(length((uv - p4) * vec2(1.55, 1.0)) * 2.65, 2.0));

              col += uPrimary * d1 * 0.44;
              col += uSecondary * d2 * 0.42;
              col += uAccent * d3 * 0.22;
              col += uAccent * d4 * 0.18;

              // Soft luminous horizon glow right behind the curved cards
              float horizonGlow = exp(-pow((uv.y - 0.26) * 4.8, 2.0));
              col += mix(uPrimary, uAccent, 0.35) * horizonGlow * 0.20;

              // Subtle architectural vignette + anti-banding film grain
              float vig = 1.0 - smoothstep(0.42, 1.18, length((uv - 0.5) * vec2(1.08, 1.0)));
              col *= 0.80 + 0.20 * vig;
              float grain = (hash(uv * 540.0 + fract(uTime * 0.1)) - 0.5) * 0.012;
              col += grain;

              gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
            }
          `}
        />
      </mesh>

      {/* Subtle floating luminous studio bokeh particles for rich 3D depth */}
      <FloatingBokeh ambientActive={ambientActive} />

      {/* Sleek dark reflective glass floor plane with ultra-subtle perspective grid + horizon sheen */}
      <mesh position={[0, WATER_Y, -14]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={0}>
        <planeGeometry args={[92, 54, 1, 1]} />
        <shaderMaterial
          ref={floorMatRef}
          uniforms={floorUniforms}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform float uTime;
            uniform float uPhase;
            uniform vec3 uPrimary;
            uniform vec3 uSecondary;
            uniform vec3 uAccent;
            varying vec2 vUv;
            void main() {
              float d = clamp(vUv.y, 0.0, 1.0);

              // Deep glossy obsidian surface blending seamlessly into active photo colors at horizon
              vec3 nearCol = mix(vec3(0.025, 0.030, 0.052), uSecondary * 0.12, 0.4);
              vec3 farCol = mix(uSecondary * 0.34, uPrimary * 0.36, 0.48);
              vec3 col = mix(nearCol, farCol, pow(d, 1.65));

              // Delicate drifting liquid glass shimmer
              float ripple = sin(vUv.y * 108.0 - uTime * 1.15 + sin(vUv.x * 20.0 + uTime * 0.4) * 1.2) * 0.5 + 0.5;
              float sheen = smoothstep(0.76, 1.0, ripple) * (0.02 + d * 0.075);
              col += mix(uPrimary, uAccent, 0.5) * sheen;

              // Crisp modern hairline architectural grid fading smoothly into distance (WebGL1/2 safe)
              vec2 gCell = abs(fract(vec2(vUv.x * 26.0, vUv.y * 18.0)) - 0.5);
              float gx = smoothstep(0.475, 0.5, gCell.x);
              float gy = smoothstep(0.472, 0.5, gCell.y);
              float line = max(gx, gy);
              float gridFade = smoothstep(0.06, 0.42, d) * (1.0 - smoothstep(0.70, 1.0, d));
              col += mix(vec3(0.85, 0.90, 1.0), uAccent, 0.35) * line * gridFade * 0.085;

              // Soft horizon line accent matched to active photo
              float edge = exp(-pow((d - 0.97) * 26.0, 2.0));
              col += mix(uPrimary, uAccent, 0.45) * edge * 0.32;

              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>
    </group>
  );
}

function FloatingBokeh({ ambientActive }: { ambientActive: boolean }) {
  const ptsRef = useRef<THREE.Points | null>(null);
  const timeRef = useRef(0);

  const geo = useMemo(() => {
    const count = 64;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 19.19) * 43758.5453;
      const s2 = Math.sin(i * 73.13) * 43758.5453;
      const s3 = Math.sin(i * 41.71) * 43758.5453;
      pos[i * 3] = ((s1 - Math.floor(s1)) - 0.5) * 18;
      pos[i * 3 + 1] = ((s2 - Math.floor(s2)) - 0.25) * 7.5;
      pos[i * 3 + 2] = -2 - (s3 - Math.floor(s3)) * 18;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((_, rawDelta) => {
    if (!ptsRef.current || !ambientActive) return;
    timeRef.current += Math.min(rawDelta, 0.05);
    ptsRef.current.rotation.y = Math.sin(timeRef.current * 0.18) * 0.08;
    ptsRef.current.position.y = Math.sin(timeRef.current * 0.45) * 0.18;
  });

  return (
    <points ref={ptsRef} geometry={geo}>
      <pointsMaterial
        color="#ffe4ee"
        size={0.075}
        transparent
        opacity={0.42}
        depthWrite={false}
      />
    </points>
  );
}

interface DestinationCard3DProps {
  item: DestinationItem;
  index: number;
  totalCount: number;
  loopPosRef: React.MutableRefObject<number>;
  ambientActive: boolean;
  hoveredIndex: number | null;
  setHoveredIndex: (idx: number | null) => void;
  onSelectCity: (city: string) => void;
  onHoverCity?: (city: string | null) => void;
}

function DestinationCard3D({
  item,
  index,
  totalCount,
  loopPosRef,
  ambientActive,
  hoveredIndex,
  setHoveredIndex,
  onSelectCity,
  onHoverCity,
}: DestinationCard3DProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const reflMeshRef = useRef<THREE.Mesh | null>(null);
  const cardMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const reflMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);
  const hoverAmtRef = useRef(0);
  const localTimeRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let builtTexture: THREE.CanvasTexture | null = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      builtTexture = buildRoundedCardTexture(img, item.number, item.name);
      setTexture(builtTexture);
    };
    img.src = item.cardTexture;
    return () => {
      cancelled = true;
      builtTexture?.dispose();
    };
  }, [item.cardTexture, item.number, item.name]);

  const fallbackTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 4;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#14192a';
      ctx.fillRect(0, 0, 4, 4);
    }
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(() => () => fallbackTex.dispose(), [fallbackTex]);

  const cardUniforms = useMemo(
    () => ({
      uMap: { value: fallbackTex },
      uOpacity: { value: 1 },
      uBrighten: { value: 0 },
      uSpot: { value: 0 },
      uTime: { value: 0 },
      uRadius: { value: 0.068 },
      uBorder: { value: 0.0085 },
    }),
    [fallbackTex],
  );

  const reflUniforms = useMemo(
    () => ({
      uMap: { value: fallbackTex },
      uOpacity: { value: 0.42 },
      uTime: { value: 0 },
      uRadius: { value: 0.068 },
    }),
    [fallbackTex],
  );

  useEffect(() => {
    const tex = texture ?? fallbackTex;
    if (cardMatRef.current) cardMatRef.current.uniforms.uMap.value = tex;
    if (reflMatRef.current) reflMatRef.current.uniforms.uMap.value = tex;
  }, [texture, fallbackTex]);

  const isHovered = hoveredIndex === index;

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const group = groupRef.current;
    if (!group) return;

    if (ambientActive) {
      localTimeRef.current += delta;
    }

    const offset = ((loopPosRef.current % totalCount) + totalCount) % totalCount;
    let slot = index - offset;
    if (slot < -totalCount / 2) slot += totalCount;
    if (slot > totalCount / 2) slot -= totalCount;

    const isVisible = slot > -0.44 && slot < 10.5;
    group.visible = isVisible;
    if (!isVisible) return;

    const floatY = ambientActive
      ? Math.sin(localTimeRef.current * 1.8 + index * 0.85) * 0.08
      : 0;

    let targetX: number;
    let targetY: number;
    let targetZ: number;
    let targetScale: number;
    let targetRotY: number;
    let targetRotZ: number;
    let targetOpacity: number;
    let spotlightAmt = 0;

    if (slot >= 0) {
      // Dynamic kinetic S-curve fan sweeping into the spotlight
      targetX = 2.38 - Math.pow(slot, 0.72) * 0.88 + Math.sin(slot * 0.7) * 0.16;
      const spotlightArc = Math.exp(-slot * slot * 0.55) * 0.18;
      spotlightAmt = Math.exp(-slot * slot * 0.85);
      targetY = 0.34 + spotlightArc + floatY + Math.cos(slot * 0.55) * 0.07;
      targetZ = 1.0 - slot * 1.92;
      targetScale = Math.max(0.38, 0.80 - slot * 0.060 + spotlightArc * 0.16);
      targetRotY = -0.26 + Math.min(0.52, slot * 0.065);
      targetRotZ = Math.min(0.07, slot * 0.011) * -1 + Math.sin(localTimeRef.current * 1.1 + index) * 0.01;
      targetOpacity = slot > 7.2 ? Math.max(0, 1 - (slot - 7.2) / 3.0) : 1.0;
    } else {
      // Rapid clean fade BEFORE approaching navbar, theme toggle, or profile button
      const back = -slot;
      targetX = 2.38 + back * 1.65;
      targetY = 0.50 + floatY - back * 0.18;
      targetZ = 1.0 + back * 1.2;
      targetScale = 0.83 + back * 0.04;
      targetRotY = -0.26 - back * 0.24;
      targetRotZ = -back * 0.05;
      targetOpacity = Math.max(0, 1 - Math.pow(back / 0.36, 1.25));
    }

    hoverAmtRef.current = THREE.MathUtils.lerp(
      hoverAmtRef.current,
      isHovered && slot > -0.25 && slot < 7.5 ? 1 : 0,
      Math.min(1, delta * 11),
    );
    const h = hoverAmtRef.current;

    group.position.set(targetX, targetY + h * 0.24, targetZ + h * 0.34);
    const s = targetScale * (1 + h * 0.065);
    group.scale.set(s, s, s);
    group.rotation.y = targetRotY + h * 0.14;
    group.rotation.z = targetRotZ;

    if (reflMeshRef.current) {
      reflMeshRef.current.position.y = -CARD_H * 0.86 - 0.06 - floatY * 0.45;
    }

    if (cardMatRef.current) {
      cardMatRef.current.uniforms.uOpacity.value = targetOpacity;
      cardMatRef.current.uniforms.uBrighten.value = h;
      cardMatRef.current.uniforms.uSpot.value = spotlightAmt;
      cardMatRef.current.uniforms.uTime.value = localTimeRef.current;
    }

    if (reflMatRef.current) {
      reflMatRef.current.uniforms.uOpacity.value =
        targetOpacity * 0.28 * Math.max(0.14, 1 - Math.max(0, slot) * 0.085);
      reflMatRef.current.uniforms.uTime.value = localTimeRef.current;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        renderOrder={5}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredIndex(index);
          onHoverCity?.(item.searchCity);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          if (hoveredIndex === index) {
            setHoveredIndex(null);
            onHoverCity?.(null);
            document.body.style.cursor = '';
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelectCity(item.searchCity);
        }}
      >
        <planeGeometry args={[CARD_W, CARD_H]} />
        <shaderMaterial
          ref={cardMatRef}
          transparent
          uniforms={cardUniforms}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform sampler2D uMap;
            uniform float uOpacity;
            uniform float uBrighten;
            uniform float uSpot;
            uniform float uTime;
            uniform float uRadius;
            uniform float uBorder;
            varying vec2 vUv;

            float roundedBoxSDF(vec2 p, vec2 b, float r) {
              vec2 q = abs(p) - b + r;
              return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
            }

            void main() {
              vec2 p = vUv - 0.5;
              p.y *= 1.6666;
              float d = roundedBoxSDF(p, vec2(0.49, 0.822), uRadius);
              float alpha = 1.0 - smoothstep(-0.004, 0.004, d);
              if (alpha < 0.01) discard;

              vec4 tex = texture2D(uMap, vUv);
              vec3 imgCol = tex.rgb * (1.0 + uBrighten * 0.12);

              // Traveling glossy light sweep across the active front card
              float sweepPos = fract(uTime * 0.42) * 2.4 - 0.7;
              float sweep = exp(-pow((vUv.x + vUv.y * 0.7 - sweepPos) * 5.2, 2.0)) * uSpot;

              // Razor-thin refined glass rim that lights up coral->peach->cyan on front spotlight card
              float frameMask = smoothstep(-uBorder - 0.0045, -uBorder, d);
              vec3 neutralRim = vec3(1.0, 0.96, 0.98);
              vec3 accentRim = mix(vec3(1.0, 0.36, 0.48), vec3(0.28, 0.86, 0.98), vUv.y);
              vec3 rimCol = mix(neutralRim, accentRim, (uSpot * 0.72 + uBrighten * 0.45));
              vec3 col = mix(imgCol, rimCol, frameMask * (0.58 + uSpot * 0.28 + uBrighten * 0.22));
              col += vec3(1.0, 0.98, 1.0) * sweep * 0.11;

              gl_FragColor = vec4(col, alpha * uOpacity);
            }
          `}
        />
      </mesh>

      <mesh
        ref={reflMeshRef}
        position={[0, -CARD_H * 0.86 - 0.06, 0]}
        scale={[1, -1, 1]}
        renderOrder={2}
      >
        <planeGeometry args={[CARD_W, CARD_H * 0.72]} />
        <shaderMaterial
          ref={reflMatRef}
          transparent
          depthWrite={false}
          depthTest={false}
          uniforms={reflUniforms}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform sampler2D uMap;
            uniform float uOpacity;
            uniform float uTime;
            uniform float uRadius;
            varying vec2 vUv;

            float roundedBoxSDF(vec2 p, vec2 b, float r) {
              vec2 q = abs(p) - b + r;
              return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
            }

            void main() {
              vec2 uv = vUv;
              float rippleFade = 1.0 - vUv.y;
              uv.x += sin(vUv.y * 46.0 + uTime * 2.4) * 0.012 * (0.2 + rippleFade);

              vec2 p = uv - 0.5;
              p.y *= 1.6666;
              float d = roundedBoxSDF(p, vec2(0.49, 0.822), uRadius);
              float shape = 1.0 - smoothstep(-0.005, 0.005, d);
              if (shape < 0.01) discard;

              float depthFade = smoothstep(0.22, 0.98, vUv.y);
              vec4 tex = texture2D(uMap, clamp(uv, 0.0, 1.0));
              gl_FragColor = vec4(tex.rgb * 0.98, shape * depthFade * uOpacity);
            }
          `}
        />
      </mesh>
    </group>
  );
}

function SceneRig({
  destinations,
  loopPosRef,
  skyPhaseRef,
  ambientActive,
  onSelectCity,
  onHoverCity,
}: Omit<Hero3DSceneProps, 'isActive'>) {
  const rigRef = useRef<THREE.Group | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { pointer, size } = useThree();
  const widthScale = size.width / Math.max(1, size.height) < 1.55 ? 0.90 : 1.0;
  const heightScale = size.height < 760 ? Math.max(0.84, size.height / 760) : 1.0;
  const aspectScale = Math.min(widthScale, heightScale);

  useEffect(() => {
    return () => {
      document.body.style.cursor = '';
    };
  }, []);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (!rigRef.current) return;
    // Ultra-subtle organic ambient sway + gentle cursor parallax
    const swayY = ambientActive ? Math.sin(clock.elapsedTime * 0.45) * 0.022 : 0;
    const swayX = ambientActive ? Math.cos(clock.elapsedTime * 0.35) * 0.01 : 0;
    rigRef.current.rotation.y = THREE.MathUtils.lerp(
      rigRef.current.rotation.y,
      pointer.x * 0.075 + swayY,
      Math.min(1, delta * 4.5),
    );
    rigRef.current.rotation.x = THREE.MathUtils.lerp(
      rigRef.current.rotation.x,
      -pointer.y * 0.038 + swayX,
      Math.min(1, delta * 4.5),
    );
  });

  return (
    <>
      <ModernBackdrop
        destinations={destinations}
        loopPosRef={loopPosRef}
        skyPhaseRef={skyPhaseRef}
        ambientActive={ambientActive}
      />
      <SceneTypography3D
        destinations={destinations}
        loopPosRef={loopPosRef}
        ambientActive={ambientActive}
      />
      <group
        ref={rigRef}
        position={[0, 0.14, 0]}
        scale={[aspectScale, aspectScale, aspectScale]}
      >
        {destinations.map((item, idx) => (
          <DestinationCard3D
            key={item.id}
            item={item}
            index={idx}
            totalCount={destinations.length}
            loopPosRef={loopPosRef}
            ambientActive={ambientActive}
            hoveredIndex={hoveredIndex}
            setHoveredIndex={setHoveredIndex}
            onSelectCity={onSelectCity}
            onHoverCity={onHoverCity}
          />
        ))}
      </group>
    </>
  );
}

export default function Hero3DScene({
  destinations,
  loopPosRef,
  skyPhaseRef,
  ambientActive,
  isActive,
  onSelectCity,
  onHoverCity,
}: Hero3DSceneProps) {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return null;
  }

  return (
    <Canvas
      frameloop={isActive ? 'always' : 'demand'}
      dpr={[1, 2]}
      camera={{ position: [0.35, 0.35, 9.2], fov: 40, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          setContextLost(true);
        });
      }}
      className="h-full w-full"
    >
      <SceneRig
        destinations={destinations}
        loopPosRef={loopPosRef}
        skyPhaseRef={skyPhaseRef}
        ambientActive={ambientActive}
        onSelectCity={onSelectCity}
        onHoverCity={onHoverCity}
      />
    </Canvas>
  );
}
