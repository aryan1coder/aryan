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
    topClip?: number;
    topFeather?: number;
    sway?: number;
    opacity?: number;
  }
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: texture },
      uRimColor: { value: new THREE.Color(options?.rimColor ?? '#38BDF8') },
      uGoldColor: { value: new THREE.Color(options?.goldColor ?? '#7DD3FC') },
      uRimStrength: { value: options?.rimStrength ?? 0.52 },
      uFadeStart: { value: options?.fadeStart ?? 0.0 },
      uFadeEnd: { value: options?.fadeEnd ?? 0.0 },
      uRadialEdgeFade: { value: options?.radialEdgeFade ?? 0.0 },
      uTopClip: { value: options?.topClip ?? 1.0 },
      uTopFeather: { value: options?.topFeather ?? 0.0 },
      uSway: { value: options?.sway ?? 0.0 },
      uOpacity: { value: options?.opacity ?? 1.0 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uSway;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        if (uSway > 0.0001) {
          float edgeSpan = abs(uv.x - 0.5) * 2.0;
          float wave = sin(uTime * 1.45 + uv.y * 4.2 + edgeSpan * 2.5);
          pos.z += wave * uSway * (0.25 + edgeSpan * 0.75);
          pos.y += cos(uTime * 1.15 + uv.x * 3.1415) * (uSway * 0.28) * edgeSpan;
        }
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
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
      uniform float uTopClip;
      uniform float uTopFeather;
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

        float topMask = uTopClip < 0.999
          ? 1.0 - smoothstep(max(0.0, uTopClip - max(0.01, uTopFeather)), uTopClip, vUv.y)
          : 1.0;

        float radialMask = 1.0;
        if (uRadialEdgeFade > 0.001) {
          vec2 ellip = (vUv - vec2(0.5, 0.56)) * vec2(1.9, 1.85);
          float radialDist = length(ellip);
          radialMask = smoothstep(1.0, 1.0 - max(0.05, uRadialEdgeFade), radialDist);
        }

        float finalAlpha = tex.a * bottomFade * topMask * radialMask * uOpacity;
        if (finalAlpha < 0.01) discard;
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
      uCoreColor: { value: new THREE.Color(options?.coreColor ?? '#7DD3FC') },
      uEdgeColor: { value: new THREE.Color(options?.edgeColor ?? '#38BDF8') },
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
      uColor: { value: new THREE.Color(options?.color ?? '#38BDF8') },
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
      uColorHot: { value: new THREE.Color(options?.colorHot ?? '#38BDF8') },
      uColorDeep: { value: new THREE.Color(options?.colorDeep ?? '#071B36') },
      uColorGold: { value: new THREE.Color(options?.colorGold ?? '#7DD3FC') },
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
export function createRadialGlowMaterial(color = '#38BDF8', opacity = 0.36): THREE.ShaderMaterial {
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
 * Animated liquid-glass surface ripple, subtle Fresnel #38BDF8 / #7DD3FC rim reflections,
 * and midnight-navy refractive sheen layered over the MeshReflectorMaterial stage floor.
 */
export function createLiquidGlassRippleMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uRimCrimson: { value: new THREE.Color('#38BDF8') },
      uRimAmber: { value: new THREE.Color('#BAE6FD') },
      uTint: { value: new THREE.Color('#071021') },
      uOpacity: { value: 0.4 },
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
 * Scroll-driven atmospheric midnight-navy & diamond-blue framing smoke curtain:
 * - At scroll 0.0: subtle ice mist (#BAE6FD) & diamond blue (#38BDF8) wisps frame the outer viewport
 *   without blocking Aryan's centerpiece silhouette or ARYAN chronolith.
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
      uColorVoid: { value: new THREE.Color('#040814') },
      uColorSmoke: { value: new THREE.Color('#071021') },
      uColorCrimson: { value: new THREE.Color('#38BDF8') },
      uColorGold: { value: new THREE.Color('#BAE6FD') },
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

/**
 * GPU vertex-interpolated particle assembly shader for the 10,000+ About Chronosphere Guardian
 * (back-facing user silhouette + coiling blue dragon-snake).
 * Supports per-particle RGB `aColor`, cascading time-stream spiral convergence (`uAssemble`),
 * idle breathing/swirl, and subtle mouse/scroll dispersion (`uPointer`, `uScrollRipple`).
 */
export function createParticleAssemblyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uAssemble: { value: 0 },
      uPixelRatio: { value: 1.25 },
      uBaseSize: { value: 16.5 },
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uPointerActive: { value: 0 },
      uScrollRipple: { value: 0 },
      uCoreColor: { value: new THREE.Color('#BAE6FD') },
      uAccentColor: { value: new THREE.Color('#38BDF8') },
      uOpacity: { value: 0.92 },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aTargetPos;
      attribute vec3 aColor;
      attribute float aPhase;
      attribute float aSize;

      uniform float uTime;
      uniform float uAssemble;
      uniform float uPixelRatio;
      uniform float uBaseSize;
      uniform vec3 uPointer;
      uniform float uPointerActive;
      uniform float uScrollRipple;

      varying float vMix;
      varying float vPhase;
      varying vec3 vColor;

      void main() {
        // Stagger particle arrival smoothly across orbital streams
        float startAt = aPhase * 0.28;
        float stagger = smoothstep(startAt, min(1.0, startAt + 0.72), clamp(uAssemble, 0.0, 1.0));
        float eased = stagger * stagger * (3.0 - 2.0 * stagger);

        // Curved spiral arc during flight from orbital time-stream into silhouette + dragon shape
        float inFlight = 1.0 - eased;
        float twistAngle = inFlight * (2.6 + aPhase * 2.2);
        float cTw = cos(twistAngle);
        float sTw = sin(twistAngle);

        vec3 originSwirl = vec3(
          position.x * cTw - position.z * sTw,
          position.y + sin(uTime * 0.9 + aPhase * 6.2831) * inFlight * 0.28,
          position.x * sTw + position.z * cTw
        );

        // Gentle idle breathing & coil undulation once assembled
        float breathe = eased * (1.0 + sin(uTime * 1.45 + aPhase * 3.1415) * 0.014);
        vec3 assembledPos = vec3(
          aTargetPos.x * breathe + sin(uTime * 1.1 + aTargetPos.y * 2.2) * eased * 0.012,
          aTargetPos.y * breathe + sin(uTime * 1.2 + aPhase * 6.2831) * eased * 0.012,
          aTargetPos.z + cos(uTime * 1.35 + aTargetPos.x * 2.1) * eased * 0.015
        );

        vec3 finalPos = mix(originSwirl, assembledPos, eased);

        // Subtle mouse hover & scroll dispersion ripple with automatic snap-back
        if (uPointerActive > 0.001) {
          vec2 deltaXY = finalPos.xy - uPointer.xy;
          float d = length(deltaXY);
          float radius = 0.85;
          if (d < radius) {
            float push = smoothstep(radius, 0.0, d) * uPointerActive * eased;
            vec2 dir = d > 0.001 ? deltaXY / d : vec2(cos(aPhase * 6.28), sin(aPhase * 6.28));
            finalPos.xy += dir * push * 0.34;
            finalPos.z += push * 0.28;
          }
        }

        if (uScrollRipple > 0.001) {
          float rip = sin(finalPos.y * 3.4 - uTime * 4.5 + aPhase * 6.2831) * uScrollRipple;
          finalPos.x += rip * 0.09;
          finalPos.z += rip * 0.12;
        }

        vMix = eased;
        vPhase = aPhase;
        vColor = aColor;

        vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        float dist = max(-mvPosition.z, 1.2);
        gl_PointSize = clamp(aSize * uPixelRatio * (uBaseSize / dist) * (0.76 + 0.32 * eased), 1.6, 11.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${PRECISION_HEADER}
      uniform vec3 uCoreColor;
      uniform vec3 uAccentColor;
      uniform float uOpacity;
      varying float vMix;
      varying float vPhase;
      varying vec3 vColor;

      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float r = length(c);
        if (r > 0.5) discard;

        float soft = pow(max(1.0 - r * 2.0, 0.0), 1.75);
        float core = smoothstep(0.24, 0.0, r);
        vec3 baseTint = dot(vColor, vec3(1.0)) > 0.01 ? vColor : mix(uAccentColor, uCoreColor, 0.45);
        vec3 col = mix(baseTint, uCoreColor, core * 0.42);
        float boost = 1.05 + core * 0.45;
        gl_FragColor = vec4(col * boost, soft * uOpacity * (0.36 + 0.64 * vMix));
      }
    `,
  });
}
