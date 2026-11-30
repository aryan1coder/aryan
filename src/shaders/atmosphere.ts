import * as THREE from 'three';

const PRECISION_HEADER = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
#else
  precision mediump float;
#endif
`;

/**
 * Renders original portrait textures (aryan-cutout.png & aryan-silhouette.png)
 * preserving natural skin/face clarity, warm fiery rim contour, radial boundary fade,
 * and smooth bottom obsidian melt with zero hard rectangular border.
 */
export function createPortraitStageMaterial(
  texture: THREE.Texture,
  options?: {
    rimColor?: string;
    goldColor?: string;
    rimStrength?: number;
    fadeStart?: number;
    fadeEnd?: number;
    radialEdgeFade?: number;
    opacity?: number;
  }
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: texture },
      uRimColor: { value: new THREE.Color(options?.rimColor ?? '#FF3B00') },
      uGoldColor: { value: new THREE.Color(options?.goldColor ?? '#FFB800') },
      uRimStrength: { value: options?.rimStrength ?? 0.56 },
      uFadeStart: { value: options?.fadeStart ?? 0.0 },
      uFadeEnd: { value: options?.fadeEnd ?? 0.0 },
      uRadialEdgeFade: { value: options?.radialEdgeFade ?? 0.0 },
      uOpacity: { value: options?.opacity ?? 1.0 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${PRECISION_HEADER}
      uniform sampler2D uMap;
      uniform vec3 uRimColor;
      uniform vec3 uGoldColor;
      uniform float uRimStrength;
      uniform float uFadeStart;
      uniform float uFadeEnd;
      uniform float uRadialEdgeFade;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.02) discard;

        float offset = 0.004;
        float aL = texture2D(uMap, clamp(vUv + vec2(-offset, 0.0), 0.0, 1.0)).a;
        float aR = texture2D(uMap, clamp(vUv + vec2(offset, 0.0), 0.0, 1.0)).a;
        float aU = texture2D(uMap, clamp(vUv + vec2(0.0, offset), 0.0, 1.0)).a;
        float aD = texture2D(uMap, clamp(vUv + vec2(0.0, -offset), 0.0, 1.0)).a;

        float neighborMin = min(min(aL, aR), min(aU, aD));
        float edgeMask = clamp((tex.a - neighborMin) * 1.4, 0.0, 1.0);

        float verticalWeight = smoothstep(0.14, 0.92, vUv.y);
        float pulse = 0.94 + 0.06 * sin(uTime * 1.2 + vUv.y * 3.5);
        vec3 rim = mix(uRimColor, uGoldColor, smoothstep(0.55, 0.96, vUv.y));

        // Preserve subject albedo strictly <= 1.0 while rim stays controlled
        vec3 baseColor = tex.rgb + rim * edgeMask * uRimStrength * verticalWeight * pulse;

        // Soft bottom melt only when fadeStart > 0.001; preserves full shoes on standing/floating poses
        float bottomFade = uFadeStart > 0.001
          ? smoothstep(uFadeEnd, uFadeStart, vUv.y)
          : 1.0;

        float radialMask = 1.0;
        if (uRadialEdgeFade > 0.001) {
          vec2 ellip = (vUv - vec2(0.5, 0.56)) * vec2(1.9, 1.85);
          float radialDist = length(ellip);
          radialMask = smoothstep(1.0, 1.0 - max(0.05, uRadialEdgeFade), radialDist);
        }

        float finalAlpha = tex.a * bottomFade * radialMask * uOpacity;
        gl_FragColor = vec4(baseColor, finalAlpha);
      }
    `,
  });
}

/**
 * Flowing fiery energy ribbon shader for TubeGeometry connecting lines and Tech Universe swirls.
 * Emits HDR intensity > 1.1 only along core filament for selective Bloom glow.
 */
export function createEnergyRibbonMaterial(options?: {
  coreColor?: string;
  edgeColor?: string;
  hdrBoost?: number;
  speed?: number;
  progress?: number;
  opacity?: number;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: options?.progress ?? 1.0 },
      uSpeed: { value: options?.speed ?? 0.6 },
      uHdrBoost: { value: options?.hdrBoost ?? 1.85 },
      uCoreColor: { value: new THREE.Color(options?.coreColor ?? '#FFB800') },
      uEdgeColor: { value: new THREE.Color(options?.edgeColor ?? '#FF3B00') },
      uOpacity: { value: options?.opacity ?? 0.92 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${PRECISION_HEADER}
      uniform float uTime;
      uniform float uProgress;
      uniform float uSpeed;
      uniform float uHdrBoost;
      uniform vec3 uCoreColor;
      uniform vec3 uEdgeColor;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        float revealMask = smoothstep(uProgress + 0.04, max(1e-5, uProgress - 0.14), vUv.x);
        if (uProgress < 0.999 && revealMask < 0.01) discard;
        float tip = 1.0 - smoothstep(0.0, 0.08, abs(vUv.x - uProgress));

        float pulse1 = 0.5 + 0.5 * sin((vUv.x * 18.0) - uTime * (uSpeed * 4.5));
        float pulse2 = 0.5 + 0.5 * sin((vUv.x * 42.0) - uTime * (uSpeed * 7.2));
        float radialV = 1.0 - abs(vUv.y * 2.0 - 1.0);
        float coreMask = smoothstep(0.15, 0.95, radialV);

        vec3 col = mix(uEdgeColor, uCoreColor, pow(max(pulse1, 0.0001), 1.4) * 0.72 + coreMask * 0.45);
        float energy = (0.55 + 0.45 * pulse1 + 0.35 * pulse2 + tip * 0.9) * coreMask;
        float edgeEnds = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);

        vec3 finalCol = col * energy * uHdrBoost;
        gl_FragColor = vec4(finalCol, energy * edgeEnds * uOpacity * (uProgress >= 0.999 ? 1.0 : revealMask));
      }
    `,
  });
}

/**
 * Animated metallic connecting beam shader (used on Golden Clock drop lines & architectural connectors).
 */
export function createMetallicLineMaterial(options?: {
  color?: string;
  hdrBoost?: number;
  opacity?: number;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 1.0 },
      uColor: { value: new THREE.Color(options?.color ?? '#FFB800') },
      uHdrBoost: { value: options?.hdrBoost ?? 1.55 },
      uOpacity: { value: options?.opacity ?? 0.85 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${PRECISION_HEADER}
      uniform float uTime;
      uniform float uProgress;
      uniform vec3 uColor;
      uniform float uHdrBoost;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        float beamPulse = 0.65 + 0.35 * sin(vUv.y * 12.0 - uTime * 3.0);
        float fadeTopBottom = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
        float reveal = smoothstep(uProgress + 0.05, max(1e-5, uProgress - 0.15), vUv.y);
        float alpha = fadeTopBottom * beamPulse * uOpacity * (uProgress >= 0.999 ? 1.0 : reveal);
        gl_FragColor = vec4(uColor * uHdrBoost * beamPulse, alpha);
      }
    `,
  });
}

/**
 * Fiery crimson-amber volumetric nebula storm backdrop shader.
 */
export function createSmokeBackdropMaterial(options?: {
  intensity?: number;
  colorHot?: string;
  colorDeep?: string;
  colorGold?: string;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: options?.intensity ?? 0.45 },
      uColorHot: { value: new THREE.Color(options?.colorHot ?? '#FF3B00') },
      uColorDeep: { value: new THREE.Color(options?.colorDeep ?? '#5C1804') },
      uColorGold: { value: new THREE.Color(options?.colorGold ?? '#FF8A00') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${PRECISION_HEADER}
      uniform float uTime;
      uniform float uIntensity;
      uniform vec3 uColorHot;
      uniform vec3 uColorDeep;
      uniform vec3 uColorGold;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          v += amp * noise(p);
          p *= 2.02;
          amp *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 centered = vUv - vec2(0.5, 0.46);
        float dist = length(centered * vec2(1.0, 1.25));

        vec2 flowUv = vUv * 2.4 + vec2(uTime * 0.035, -uTime * 0.065);
        float n1 = fbm(flowUv);
        float n2 = fbm(flowUv * 1.55 - vec2(uTime * 0.025, uTime * 0.045) + n1 * 0.6);

        float radialMask = smoothstep(0.65, 0.04, dist);
        float smoke = smoothstep(0.24, 0.86, n2) * radialMask;

        vec3 col = mix(uColorDeep, uColorHot, smoothstep(0.25, 0.78, n2) * 0.85);
        col = mix(col, uColorGold, smoothstep(0.7, 0.96, n1 * radialMask) * 0.45);

        gl_FragColor = vec4(col * smoke * uIntensity, smoke * uIntensity * 0.82);
      }
    `,
  });
}

/**
 * Soft additive halo for studio backlighting.
 */
export function createRadialGlowMaterial(color = '#FF3B00', opacity = 0.36): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${PRECISION_HEADER}
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        float d = distance(vUv, vec2(0.5));
        float falloff = pow(max(clamp(1.0 - d * 2.0, 0.0, 1.0), 0.0001), 2.6);
        gl_FragColor = vec4(uColor * falloff, falloff * uOpacity);
      }
    `,
  });
}

/**
 * Animated liquid-glass surface ripple, subtle Fresnel #FF3B00 / #FFB800 rim reflections,
 * and obsidian refractive sheen layered over the MeshReflectorMaterial stage floor.
 */
export function createLiquidGlassRippleMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uRimCrimson: { value: new THREE.Color('#FF3B00') },
      uRimAmber: { value: new THREE.Color('#FFB800') },
      uTint: { value: new THREE.Color('#06070a') },
      uOpacity: { value: 0.42 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      ${PRECISION_HEADER}
      uniform float uTime;
      uniform vec3 uRimCrimson;
      uniform vec3 uRimAmber;
      uniform vec3 uTint;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vec2 centered = (vUv - vec2(0.5)) * 2.0;
        float dist = length(centered);
        if (dist > 0.98) discard;

        // Multi-directional slow liquid-glass interference ripples
        float r1 = sin(dist * 26.0 - uTime * 1.15);
        float r2 = sin(centered.x * 16.0 + centered.y * 12.0 + uTime * 0.72);
        float r3 = sin((centered.x - centered.y) * 20.0 - uTime * 0.9);
        float wave = (r1 * 0.45 + r2 * 0.3 + r3 * 0.25);

        // Specular micro-caustic crests along wave ridges
        float crest = smoothstep(0.45, 0.95, wave);
        float glint = pow(max(crest, 0.0001), 2.4);

        // Fresnel grazing sheen from camera view vector
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 rippleNormal = normalize(vec3(
          cos(centered.x * 18.0 + uTime * 0.8) * 0.045,
          1.0,
          cos(centered.y * 18.0 - uTime * 0.9) * 0.045
        ));
        float ndotv = clamp(dot(rippleNormal, viewDir), 0.0001, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0001), 3.4);

        float stageFade = smoothstep(0.95, 0.12, dist);
        vec3 rimMix = mix(uRimCrimson, uRimAmber, 0.5 + 0.5 * sin(dist * 8.0 - uTime * 0.6));
        vec3 col = uTint * 0.2 + rimMix * (glint * 0.26 + fresnel * 0.42);

        float alpha = clamp((glint * 0.22 + fresnel * 0.28) * stageFade * (uOpacity * 0.72), 0.18, 0.32);
        alpha *= stageFade;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Scroll-driven atmospheric crimson-amber framing smoke curtain:
 * - At scroll 0.0: subtle fiery crimson (#FF3B00) & amber (#FFB800) wisps frame the outer viewport
 *   without blocking Aryan's centerpiece silhouette or ARYAN monolith.
 * - As scroll progresses 0.0 -> 1.0: smoke smoothly parts outward, thins out, and dissolves.
 * - Reversing scroll brings the framing smoke back smoothly.
 */
export function createScrollSmokeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uColorVoid: { value: new THREE.Color('#090708') },
      uColorSmoke: { value: new THREE.Color('#28120B') },
      uColorCrimson: { value: new THREE.Color('#FF3B00') },
      uColorGold: { value: new THREE.Color('#FFB800') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${PRECISION_HEADER}
      uniform float uTime;
      uniform float uProgress;
      uniform vec3 uColorVoid;
      uniform vec3 uColorSmoke;
      uniform vec3 uColorCrimson;
      uniform vec3 uColorGold;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          v += amp * noise(p);
          p *= 2.04;
          amp *= 0.5;
        }
        return v;
      }

      void main() {
        float p = clamp(uProgress, 0.0, 1.0);
        if (p >= 0.995) discard;

        // Drift outward left/right as user scrolls down
        float sideSign = vUv.x >= 0.5 ? 1.0 : -1.0;
        vec2 driftUv = vUv + vec2(-sideSign * p * 0.36, -p * 0.14);

        vec2 flowA = driftUv * 2.5 + vec2(uTime * 0.055, -uTime * 0.08);
        vec2 flowB = driftUv * 4.1 - vec2(uTime * 0.04, uTime * 0.06);
        float n1 = fbm(flowA);
        float n2 = fbm(flowB + n1 * 0.65);

        // Keep central subject & face readable while rich smoke frames lower & outer stage at scroll 0.0
        float centerDist = length((vUv - vec2(0.5, 0.52)) * vec2(1.05, 0.96));
        float centerClear = smoothstep(0.24 + p * 0.42, 0.64 + p * 0.48, centerDist);

        // Turbulent smoke density that thins smoothly with scroll progress
        float density = smoothstep(0.22 + p * 0.56, 0.84, n2) * centerClear;
        float rimBand = smoothstep(0.14, 0.54, n1) * centerClear;

        vec3 ember = mix(uColorCrimson, uColorGold, smoothstep(0.32, 0.84, n1));
        vec3 baseSmoke = mix(uColorVoid, uColorSmoke, smoothstep(0.22, 0.8, n2));
        vec3 col = mix(baseSmoke, ember, clamp(rimBand * 0.85, 0.0, 1.0));

        float scrollFade = 1.0 - smoothstep(0.12, 0.98, p);
        float alpha = clamp(density * scrollFade * 0.78, 0.0, 0.78);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}
