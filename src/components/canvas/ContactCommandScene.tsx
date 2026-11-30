'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RoundedBox } from '@react-three/drei';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAMBER_Y, CONTACT_INFO, PROFILE } from '@/data/portfolio';
import { useCachedTexture } from '@/hooks/useCachedTexture';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';
import { getTransparentFallbackTexture } from '@/lib/textures';
import { clamp, damp } from '@/lib/webgl';
import {
  createPortraitStageMaterial,
  createRadialGlowMaterial,
} from '@/shaders/atmosphere';
import type { SceneProgress } from '@/types';
import ChamberFloor from '@/components/canvas/ChamberFloor';
import EmberParticles from '@/components/canvas/EmberParticles';

interface ContactCommandSceneProps {
  sceneProgressRef: React.MutableRefObject<SceneProgress>;
  onSelectChannel: (id: 'github' | 'linkedin' | 'whatsapp' | 'email') => void;
}

function createCommandDeckScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1440;
  canvas.height = 880;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#07070A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createRadialGradient(720, 380, 40, 720, 380, 620);
    grad.addColorStop(0, 'rgba(255, 138, 0, 0.24)');
    grad.addColorStop(0.6, 'rgba(255, 59, 0, 0.08)');
    grad.addColorStop(1, 'rgba(5, 5, 7, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    ctx.textAlign = 'center';
    ctx.shadowColor = '#FF8A00';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#FFE4BE';
    ctx.font = '700 108px Anton, Impact, sans-serif';
    ctx.fillText("LET'S BUILD", canvas.width / 2, 260);
    ctx.fillText('SOMETHING INSANE', canvas.width / 2, 385);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#D4D4D8';
    ctx.font = '500 32px "JetBrains Mono", monospace';
    ctx.fillText('SUBMIT A SIGNAL', canvas.width / 2, 465);
    ctx.textAlign = 'left';
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createFloatingBadgeTexture(
  kind: 'github' | 'linkedin' | 'whatsapp' | 'email',
  title: string,
  subtitle: string,
  accent: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Smoked glass pill backing
    ctx.fillStyle = 'rgba(10, 10, 14, 0.92)';
    ctx.beginPath();
    ctx.roundRect(6, 6, canvas.width - 12, canvas.height - 12, 24);
    ctx.fill();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Left emblem medallion matching Reference 2
    const cx = 64;
    const cy = 74;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (kind === 'github') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0A0A0E';
      ctx.font = '700 22px "Space Grotesk", sans-serif';
      ctx.fillText('GH', cx, cy);
    } else if (kind === 'linkedin') {
      ctx.fillStyle = '#0A66C2';
      ctx.beginPath();
      ctx.roundRect(cx - 22, cy - 22, 44, 44, 10);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 28px "Space Grotesk", sans-serif';
      ctx.fillText('in', cx, cy + 2);
    } else if (kind === 'whatsapp') {
      ctx.fillStyle = '#FF8A00';
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0A0A0E';
      ctx.font = '700 20px "Space Grotesk", sans-serif';
      ctx.fillText('WA', cx, cy + 1);
    } else {
      // Gmail bold red M emblem
      ctx.fillStyle = '#EA4335';
      ctx.beginPath();
      ctx.roundRect(cx - 22, cy - 16, 44, 32, 6);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy + 9);
      ctx.lineTo(cx - 15, cy - 8);
      ctx.lineTo(cx, cy + 3);
      ctx.lineTo(cx + 15, cy - 8);
      ctx.lineTo(cx + 15, cy + 9);
      ctx.stroke();
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 26px "Space Grotesk", sans-serif';
    ctx.fillText(title, 116, 62);

    ctx.fillStyle = '#D4D4D8';
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText(subtitle, 116, 100);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface FloatingDeckBadgeProps {
  kind: 'github' | 'linkedin' | 'whatsapp' | 'email';
  position: [number, number, number];
  narrowPosition: [number, number, number];
  rotation: [number, number, number];
  label: string;
  sublabel: string;
  accentColor: string;
  chamberActiveRef: React.MutableRefObject<boolean>;
  onClick: () => void;
}

function FloatingDeckBadge({
  kind,
  position,
  narrowPosition,
  rotation,
  label,
  sublabel,
  accentColor,
  chamberActiveRef,
  onClick,
}: FloatingDeckBadgeProps) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const plateTex = useMemo(
    () => createFloatingBadgeTexture(kind, label, sublabel, accentColor),
    [kind, label, sublabel, accentColor]
  );

  useEffect(() => {
    return () => {
      plateTex.dispose();
    };
  }, [plateTex]);

  useFrame((state, delta) => {
    if (!chamberActiveRef.current) return;
    const g = ref.current;
    if (!g) return;
    const dt = Math.min(delta, 0.15);
    const t = state.clock.elapsedTime;
    const isPhone = state.viewport.aspect < 0.72;
    const pos = isPhone ? narrowPosition : position;
    g.position.x = damp(g.position.x, pos[0], 6, dt);
    g.position.y = pos[1] + Math.sin(t * 1.2 + pos[0]) * 0.06;
    g.position.z = pos[2];
    const targetScale = (isPhone ? 0.62 : 0.94) * (hovered ? 1.1 : 1.0);
    g.scale.setScalar(damp(g.scale.x, targetScale, 8, dt));
  });

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHovered(true);
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
        setHovered(false);
      }}
    >
      <RoundedBox args={[2.12, 0.62, 0.08]} radius={0.08} smoothness={3}>
        <meshPhysicalMaterial
          color="#09090D"
          transparent
          opacity={0.86}
          roughness={0.1}
          clearcoat={1}
        />
      </RoundedBox>

      {/* Crisp self-contained vector channel texture (zero blank rings!) */}
      <mesh position={[0, 0, 0.044]}>
        <planeGeometry args={[2.06, 0.6]} />
        <meshBasicMaterial map={plateTex} transparent />
      </mesh>
    </group>
  );
}

/**
 * Reference 2 — FLOATING CONTACT COMMAND DECK:
 * - Tilted 3D smoked-glass brushed titanium command deck displaying "LET'S BUILD SOMETHING INSANE"
 * - Foreground /me/aryan-floating-side.png cleanly masked on the left-center reflective floor
 *   angled 45-degrees toward the floating 3D holographic deck
 * - Interactive glowing floating 3D badges: GitHub, LinkedIn, WhatsApp (+91 9752259961), Gmail
 */
export default function ContactCommandScene({
  sceneProgressRef,
  onSelectChannel,
}: ContactCommandSceneProps) {
  const profile = useDeviceProfile();
  const loadedFloatingSide = useCachedTexture(PROFILE.portraits.floatingSide);
  const floatingSideTexture = loadedFloatingSide ?? getTransparentFallbackTexture();

  const chamberRef = useRef<THREE.Group>(null);
  const isActiveRef = useRef(false);
  const deckGroupRef = useRef<THREE.Group>(null);
  const portraitRef = useRef<THREE.Mesh>(null);

  const deckTex = useMemo(() => createCommandDeckScreenTexture(), []);
  const glowMat = useMemo(() => createRadialGlowMaterial('#FF3B00', 0.45), []);
  const silMat = useMemo(() => {
    return createPortraitStageMaterial(getTransparentFallbackTexture(), {
      rimColor: '#FF3B00',
      goldColor: '#FF8A00',
      rimStrength: 0.58,
      fadeStart: 0.0,
      fadeEnd: 0.0,
      radialEdgeFade: 0.0,
      opacity: 1,
    });
  }, []);

  useEffect(() => {
    return () => {
      deckTex.dispose();
      glowMat.dispose();
      silMat.dispose();
    };
  }, [deckTex, glowMat, silMat]);

  const portraitHeight = 3.05;
  const portraitWidth = portraitHeight * (1792 / 2400);

  useFrame((state, delta) => {
    const chamber = chamberRef.current;
    if (!chamber) return;
    const p = sceneProgressRef.current;
    const isVisible = Math.abs(p.activeCameraY - CHAMBER_Y.contact) < 19;
    isActiveRef.current = isVisible;
    chamber.visible = isVisible;
    if (!isVisible) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const aspect = state.viewport.aspect;
    const isPhone = aspect < 0.72;
    const scroll = clamp(p.contact, 0, 1);

    const pMat = portraitRef.current?.material as THREE.ShaderMaterial | undefined;
    if (pMat?.uniforms.uMap && pMat.uniforms.uMap.value !== floatingSideTexture) {
      pMat.uniforms.uMap.value = floatingSideTexture;
    }
    if (pMat?.uniforms.uTime) pMat.uniforms.uTime.value = t;

    if (deckGroupRef.current) {
      deckGroupRef.current.position.x = damp(
        deckGroupRef.current.position.x,
        isPhone ? 0 : -0.78,
        8,
        dt
      );
      deckGroupRef.current.position.y =
        (isPhone ? 1.15 : 0.42) + Math.sin(t * 0.9) * 0.04;
      deckGroupRef.current.rotation.y = damp(
        deckGroupRef.current.rotation.y,
        0.12 + (scroll - 0.5) * 0.06,
        6,
        dt
      );
      deckGroupRef.current.scale.setScalar(
        damp(deckGroupRef.current.scale.x, isPhone ? 0.6 : 0.78, 6, dt)
      );
    }

    const floatY = profile.prefersReducedMotion ? 0 : Math.sin(t * 1.3) * 0.055;
    if (portraitRef.current) {
      const targetScale = isPhone ? 0.74 : 0.94;
      portraitRef.current.position.x = damp(
        portraitRef.current.position.x,
        isPhone ? -0.35 : -2.15,
        8,
        dt
      );
      portraitRef.current.position.y =
        -1.88 + (0.5 - 0.09) * portraitHeight * targetScale + floatY;
      portraitRef.current.rotation.y = damp(
        portraitRef.current.rotation.y,
        isPhone ? 0.16 : 0.26,
        6,
        dt
      );
      portraitRef.current.scale.setScalar(
        damp(portraitRef.current.scale.x, targetScale, 5, dt)
      );
    }
  });

  return (
    <group ref={chamberRef} position={[0, CHAMBER_Y.contact, 0]}>
      <pointLight position={[0, 2.2, -1.0]} color="#FF8A00" intensity={12} distance={20} />
      <pointLight position={[-3.5, 1.5, 2.5]} color="#38BDF8" intensity={4} distance={16} />
      <pointLight position={[3.5, 1.2, 2.5]} color="#FF3B00" intensity={6} distance={16} />

      <mesh position={[-0.4, 0.3, -2.5]} material={glowMat}>
        <planeGeometry args={[14, 9]} />
      </mesh>

      {/* Tilted 3D Smoked-Glass Titanium Command Deck */}
      <group
        ref={deckGroupRef}
        position={[-0.45, 0.48, -0.5]}
        rotation={[-0.08, 0.1, 0.025]}
      >
        {/* Brushed silver-titanium beveled housing */}
        <RoundedBox args={[5.4, 3.35, 0.18]} radius={0.14} smoothness={4}>
          <meshStandardMaterial
            color="#343640"
            metalness={0.92}
            roughness={0.22}
            envMapIntensity={1.8}
          />
        </RoundedBox>

        {/* Smoked optical crystal faceplate */}
        <RoundedBox args={[5.2, 3.16, 0.22]} radius={0.11} smoothness={4}>
          <meshPhysicalMaterial
            color="#0B0B0F"
            transparent
            opacity={0.82}
            roughness={0.1}
            metalness={0.16}
            clearcoat={1}
          />
        </RoundedBox>

        <mesh position={[0, 0, 0.116]}>
          <planeGeometry args={[4.95, 2.95]} />
          <meshBasicMaterial map={deckTex} transparent opacity={0.96} />
        </mesh>

        {/* Floating 3D Interactive Neon Glass Badges matching Reference 2 */}
        <FloatingDeckBadge
          kind="github"
          position={[-1.75, 1.02, 0.44]}
          narrowPosition={[-1.2, 1.45, 0.38]}
          rotation={[0, 0.12, 0.04]}
          label="GitHub"
          sublabel={CONTACT_INFO.githubHandle}
          accentColor="#FF3B00"
          chamberActiveRef={isActiveRef}
          onClick={() => onSelectChannel('github')}
        />
        <FloatingDeckBadge
          kind="linkedin"
          position={[-1.65, -0.32, 0.56]}
          narrowPosition={[-1.2, -1.15, 0.42]}
          rotation={[0, 0.1, -0.02]}
          label="LinkedIn"
          sublabel="in/aryansaxena1009"
          accentColor="#38BDF8"
          chamberActiveRef={isActiveRef}
          onClick={() => onSelectChannel('linkedin')}
        />
        <FloatingDeckBadge
          kind="whatsapp"
          position={[1.75, 0.96, 0.44]}
          narrowPosition={[1.2, 1.45, 0.38]}
          rotation={[0, -0.1, -0.04]}
          label="WhatsApp"
          sublabel={CONTACT_INFO.phoneDisplay}
          accentColor="#FF8A00"
          chamberActiveRef={isActiveRef}
          onClick={() => onSelectChannel('whatsapp')}
        />
        <FloatingDeckBadge
          kind="email"
          position={[1.65, -0.42, 0.52]}
          narrowPosition={[1.2, -1.15, 0.42]}
          rotation={[0, -0.1, 0.03]}
          label="Gmail"
          sublabel={CONTACT_INFO.email}
          accentColor="#FF3B00"
          chamberActiveRef={isActiveRef}
          onClick={() => onSelectChannel('email')}
        />
      </group>

      {/* Left-Center Foreground 45-deg Side-Angle Floating Figure angled toward Command Deck */}
      <mesh
        ref={portraitRef}
        position={[-2.15, -0.24, 1.45]}
        rotation={[0, 0.26, 0]}
        material={silMat}
      >
        <planeGeometry args={[portraitWidth, portraitHeight]} />
      </mesh>

      <EmberParticles
        count={Math.round(56 * profile.particleMultiplier)}
        spreadX={13}
        spreadY={7}
        spreadZ={5.5}
        speed={0.24}
        size={0.015}
        color="#FF8A00"
        hdrMultiplier={1.9}
        floorY={-1.95}
        activeRef={isActiveRef}
      />

      <ChamberFloor
        y={-2.02}
        ringColor="#FF8A00"
        secondaryRingColor="#FF3B00"
        glowColor="#FF3B00"
        glowOpacity={0.52}
        ringOpacity={0.32}
        showGrid
      />
    </group>
  );
}
