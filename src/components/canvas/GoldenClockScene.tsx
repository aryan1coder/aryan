'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CHAMBER_Y,
  PROFILE,
  TIMELINE_ARC_MARKERS,
} from '@/data/portfolio';
import { useCachedTexture } from '@/hooks/useCachedTexture';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';
import { SCENE_CONFIG } from '@/lib/scene-config';
import { getTransparentFallbackTexture } from '@/lib/textures';
import { clamp, damp } from '@/lib/webgl';
import {
  createMetallicLineMaterial,
  createPortraitStageMaterial,
  createRadialGlowMaterial,
} from '@/shaders/atmosphere';
import type { Milestone, SceneProgress } from '@/types';
import ChamberFloor from '@/components/canvas/ChamberFloor';
import EmberParticles from '@/components/canvas/EmberParticles';

interface GoldenClockSceneProps {
  sceneProgressRef: React.MutableRefObject<SceneProgress>;
  milestones: Milestone[];
  allFilteredMilestones: Milestone[];
  selectedArcIndex: number | null;
  focusedEpochIndex: number;
  selectedMilestoneId: string;
  onSelectEpoch: (arcIndex: number) => void;
  onSelectMilestone: (milestone: Milestone) => void;
}

const CALIBRATION_TICKS = 60;

function createEpochTabletTexture(
  epochLabel: string,
  milestone: Milestone | undefined,
  countInEpoch: number,
  isFocused: boolean,
  isMatched: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep frosted-obsidian card surface matching Reference 4
    ctx.fillStyle = isFocused ? '#120D09' : '#09090D';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createRadialGradient(256, 70, 12, 256, 130, 420);
    grad.addColorStop(
      0,
      isFocused
        ? 'rgba(255, 184, 0, 0.34)'
        : isMatched
          ? 'rgba(255, 138, 0, 0.14)'
          : 'rgba(154, 154, 154, 0.04)'
    );
    grad.addColorStop(1, 'rgba(5, 5, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Sleek rounded frosted frame
    ctx.strokeStyle = isFocused
      ? 'rgba(255, 184, 0, 0.85)'
      : isMatched
        ? 'rgba(255, 138, 0, 0.35)'
        : 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = isFocused ? 4 : 2;
    ctx.beginPath();
    ctx.roundRect(14, 14, canvas.width - 28, canvas.height - 28, 22);
    ctx.stroke();

    // Bold Epoch Header ("2025", "FEB 26", "JUN 26", "SEP 26", "OCT 26", "NOV 26")
    ctx.fillStyle = isFocused ? '#FFB800' : isMatched ? '#F4A24D' : '#66666E';
    ctx.font = '700 84px Anton, Impact, sans-serif';
    ctx.fillText(epochLabel, 36, 114);

    // Milestone headline
    ctx.fillStyle = isMatched ? '#FFFFFF' : '#9A9A9A';
    ctx.font = '600 22px "Space Grotesk", sans-serif';
    const headline = milestone ? milestone.title.toUpperCase() : 'ARCHIVE EPOCH';
    const words = headline.split(' ');
    let line1 = '';
    let line2 = '';
    for (const w of words) {
      if ((line1 + ' ' + w).trim().length <= 22) line1 = (line1 + ' ' + w).trim();
      else if ((line2 + ' ' + w).trim().length <= 22) line2 = (line2 + ' ' + w).trim();
    }
    ctx.fillText(line1, 36, 170);
    if (line2) ctx.fillText(line2, 36, 204);

    ctx.fillStyle = '#9A9A9A';
    ctx.font = '500 17px "JetBrains Mono", monospace';
    ctx.fillText(
      milestone ? milestone.locationOrIssuer.slice(0, 34) : `${countInEpoch} RECORDS`,
      36,
      250
    );

    // Subtle dark architectural crest panel
    ctx.fillStyle = 'rgba(5, 5, 8, 0.86)';
    ctx.strokeStyle = isFocused ? 'rgba(255, 184, 0, 0.35)' : 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(36, 336, canvas.width - 72, 250, 14);
    ctx.fill();
    ctx.stroke();

    const cx = canvas.width / 2;
    const cy = 460;
    [76, 52, 28].forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle =
        idx === 1 && isFocused ? '#FFB800' : 'rgba(255, 184, 0, 0.22)';
      ctx.lineWidth = idx === 1 ? 2.5 : 1.25;
      ctx.stroke();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = isFocused ? '#FFB800' : '#FFFFFF';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText(`${countInEpoch} RECORD${countInEpoch === 1 ? '' : 'S'}`, cx, cy + 8);
    ctx.textAlign = 'left';
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

interface EpochTabletProps {
  index: number;
  epochLabel: string;
  milestone: Milestone | undefined;
  countInEpoch: number;
  isFocused: boolean;
  isMatched: boolean;
  scrollRef: React.MutableRefObject<number>;
  chamberActiveRef: React.MutableRefObject<boolean>;
  beamMat: THREE.ShaderMaterial;
  onSelect: () => void;
}

function EpochTabletNode({
  index,
  epochLabel,
  milestone,
  countInEpoch,
  isFocused,
  isMatched,
  scrollRef,
  chamberActiveRef,
  beamMat,
  onSelect,
}: EpochTabletProps) {
  const groupRef = useRef<THREE.Group>(null);
  const beamMeshRef = useRef<THREE.Mesh>(null);
  const initRef = useRef(false);

  const texture = useMemo(
    () =>
      createEpochTabletTexture(
        epochLabel,
        milestone,
        countInEpoch,
        isFocused,
        isMatched
      ),
    [epochLabel, milestone, countInEpoch, isFocused, isMatched]
  );

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame((state, delta) => {
    if (!chamberActiveRef.current) return;
    const dt = Math.min(delta, 0.05);
    const g = groupRef.current;
    if (!g) return;

    if (index === 0) {
      const bMat = beamMeshRef.current?.material as THREE.ShaderMaterial | undefined;
      if (bMat?.uniforms.uTime) {
        bMat.uniforms.uTime.value = state.clock.elapsedTime;
      }
    }

    const aspect = state.viewport.aspect;
    const isPhone = aspect < 0.72;
    const scroll = clamp(scrollRef.current, 0, 1);

    // Suspended along lower outer golden arc, sliding smoothly along the sweep as user scrolls
    const baseT = index / (TIMELINE_ARC_MARKERS.length - 1);
    const slideShift = (scroll - 0.5) * -0.18;
    const t = clamp(baseT + slideShift, -0.08, 1.08);

    const arcX = isPhone ? (t - 0.5) * 3.1 : -1.55 + t * 5.9;
    const arcY = isPhone
      ? 0.52 - t * 0.62 + (isFocused ? 0.14 : 0)
      : 0.92 - t * 1.18 + Math.pow(t - 0.45, 2) * 0.35 + (isFocused ? 0.16 : 0);
    const arcZ = isPhone
      ? -2.8 + t * 1.9 + (isFocused ? 0.55 : 0)
      : -4.1 + t * 4.2 + (isFocused ? 0.68 : 0);
    const scale = (isPhone ? 0.54 : 0.68 + t * 0.46) * (isFocused ? 1.12 : 1.0);
    const rotY = -0.34 + (t - 0.5) * 0.16;

    if (!initRef.current) {
      g.position.set(arcX, arcY, arcZ);
      g.scale.setScalar(scale);
      g.rotation.y = rotY;
      initRef.current = true;
    } else {
      g.position.x = damp(g.position.x, arcX, 7, dt);
      g.position.y = damp(g.position.y, arcY, 7, dt);
      g.position.z = damp(g.position.z, arcZ, 7, dt);
      g.scale.setScalar(damp(g.scale.x, scale, 7, dt));
      g.rotation.y = damp(g.rotation.y, rotY, 6, dt);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Thin glowing vertical golden tether linking card up to golden clock arc */}
      <mesh ref={beamMeshRef} position={[0, 1.72, 0]} material={beamMat}>
        <cylinderGeometry args={[0.01, 0.01, 2.0, 8]} />
      </mesh>

      {/* Luminous connection spark dot on top edge of suspended card */}
      <mesh position={[0, 0.78, 0]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshBasicMaterial
          color={isFocused ? '#FFE08A' : '#FF8A00'}
          toneMapped={false}
        />
      </mesh>

      <group
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        <RoundedBox args={[1.22, 1.52, 0.06]} radius={0.06} smoothness={2}>
          <meshStandardMaterial
            color="#0B0B0F"
            transparent
            opacity={isMatched ? 0.88 : 0.42}
            roughness={0.14}
            metalness={0.52}
            envMapIntensity={1.55}
          />
        </RoundedBox>

        {/* Glowing amber border highlight when focused */}
        <mesh position={[0, 0, -0.005]}>
          <planeGeometry args={[1.26, 1.56]} />
          <meshBasicMaterial
            color={isFocused ? '#FFB800' : '#322214'}
            toneMapped={!isFocused}
            transparent
            opacity={isFocused ? 0.92 : 0.25}
          />
        </mesh>

        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[1.14, 1.42]} />
          <meshBasicMaterial
            map={texture}
            transparent
            opacity={isMatched ? 1 : 0.38}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Reference 4 — A JOURNEY THROUGH TIME (Monumental Golden Clock):
 * - Massive sweeping golden-amber upper-right clock dial with concentric rings,
 *   luminous tick marks, golden dust sparks, bright pivot orb, and two glowing hands
 * - Suspended curved time cards connected via thin glowing golden tethers
 * - Center-bottom standing aryan-silhouette.png inside 3 concentric glowing floor rings
 */
export default function GoldenClockScene({
  sceneProgressRef,
  milestones,
  allFilteredMilestones,
  selectedArcIndex,
  focusedEpochIndex,
  selectedMilestoneId,
  onSelectEpoch,
  onSelectMilestone,
}: GoldenClockSceneProps) {
  const profile = useDeviceProfile();
  const loadedSil = useCachedTexture(PROFILE.portraits.silhouette);
  const silTexture = loadedSil ?? getTransparentFallbackTexture();

  const chamberRef = useRef<THREE.Group>(null);
  const isActiveRef = useRef(false);
  const dialRef = useRef<THREE.Group>(null);
  const handRef = useRef<THREE.Group>(null);
  const subHandRef = useRef<THREE.Group>(null);
  const ticksRef = useRef<THREE.InstancedMesh>(null);
  const portraitRef = useRef<THREE.Mesh>(null);
  const scrollLocalRef = useRef(0);
  const smoothAngleRef = useRef(SCENE_CONFIG.timeline.startAngle);

  const portraitMat = useMemo(() => {
    return createPortraitStageMaterial(getTransparentFallbackTexture(), {
      rimColor: '#FF8A00',
      goldColor: '#FFB800',
      rimStrength: 0.58,
      fadeStart: 0.0,
      fadeEnd: 0.0,
      radialEdgeFade: 0.0,
      opacity: 1,
    });
  }, []);

  const clockGlowMat = useMemo(() => createRadialGlowMaterial('#FFB800', 0.5), []);
  const beamMat = useMemo(
    () =>
      createMetallicLineMaterial({
        color: '#FFB800',
        hdrBoost: 1.85,
        opacity: 0.86,
      }),
    []
  );

  useEffect(() => {
    return () => {
      portraitMat.dispose();
      clockGlowMat.dispose();
      beamMat.dispose();
    };
  }, [portraitMat, clockGlowMat, beamMat]);

  const { dialRadius, startAngle, endAngle } = SCENE_CONFIG.timeline;

  useEffect(() => {
    const mesh = ticksRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < CALIBRATION_TICKS; i++) {
      const ang = (i / CALIBRATION_TICKS) * Math.PI * 2;
      const major = i % 6 === 0;
      const r = dialRadius - 0.16;
      dummy.position.set(Math.cos(ang) * r, Math.sin(ang) * r, 0.04);
      dummy.rotation.set(0, 0, ang - Math.PI / 2);
      dummy.scale.set(major ? 1.6 : 0.78, major ? 1.8 : 0.9, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [dialRadius]);

  useFrame((state, delta) => {
    const chamber = chamberRef.current;
    if (!chamber) return;
    const p = sceneProgressRef.current;
    const isVisible = Math.abs(p.activeCameraY - CHAMBER_Y.timeline) < 19;
    isActiveRef.current = isVisible;
    chamber.visible = isVisible;
    if (!isVisible) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scroll = clamp(p.timeline, 0, 1);
    scrollLocalRef.current = scroll;

    const aspect = state.viewport.aspect;
    const isPhone = aspect < 0.72;

    const pMat = portraitRef.current?.material as THREE.ShaderMaterial | undefined;
    if (pMat?.uniforms.uMap && pMat.uniforms.uMap.value !== silTexture) {
      pMat.uniforms.uMap.value = silTexture;
    }
    if (pMat?.uniforms.uTime) pMat.uniforms.uTime.value = t;

    // Massive sweeping golden clock positioned upper-right matching Reference 4
    if (dialRef.current) {
      const targetX = isPhone ? 0.35 : 2.15;
      const targetY = isPhone ? 2.15 : 2.35;
      const targetScale = isPhone ? 0.62 : 1.02;
      dialRef.current.position.x = damp(dialRef.current.position.x, targetX, 8, dt);
      dialRef.current.position.y = damp(dialRef.current.position.y, targetY, 8, dt);
      dialRef.current.scale.setScalar(damp(dialRef.current.scale.x, targetScale, 8, dt));
    }

    const targetNorm =
      selectedArcIndex !== null
        ? selectedArcIndex / (TIMELINE_ARC_MARKERS.length - 1)
        : scroll;
    const targetAngle =
      startAngle + (endAngle - startAngle) * clamp(targetNorm, 0, 1);
    smoothAngleRef.current = damp(smoothAngleRef.current, targetAngle, 16, dt);

    if (handRef.current) {
      handRef.current.rotation.z = smoothAngleRef.current - Math.PI / 2;
    }
    if (subHandRef.current) {
      subHandRef.current.rotation.z = smoothAngleRef.current * 0.48 + 0.68;
    }
  });

  const portraitHeight = 3.15;
  const portraitWidth = portraitHeight * (1792 / 2400);
  const portraitAnchorY = -1.97 + (0.5 - 0.042) * portraitHeight;

  return (
    <group ref={chamberRef} position={[0, CHAMBER_Y.timeline, 0]}>
      <pointLight position={[2.2, 3.0, -1.0]} color="#FFB800" intensity={18} distance={26} />
      <pointLight position={[0, 0.2, 2.2]} color="#FF8A00" intensity={8} distance={18} />

      {/* Giant Top-Right Architectural Golden Clock */}
      <group
        ref={dialRef}
        position={[2.15, 2.35, -2.9]}
        rotation={[0.38, -0.26, -0.06]}
      >
        <mesh position={[0, 0, -0.55]} material={clockGlowMat}>
          <planeGeometry args={[10.5, 10.5]} />
        </mesh>

        {/* Smoked glass clock disc */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.05]}>
          <cylinderGeometry args={[dialRadius, dialRadius, 0.05, 60]} />
          <meshStandardMaterial
            color="#0B0B0F"
            transparent
            opacity={0.58}
            roughness={0.12}
            metalness={0.44}
            envMapIntensity={1.4}
          />
        </mesh>

        {/* Luminous Concentric Golden-Amber Rings */}
        {[dialRadius, dialRadius * 0.82, dialRadius * 0.56, dialRadius + 0.36].map(
          (rad, idx) => (
            <mesh key={rad} position={[0, 0, 0.02 - idx * 0.01]}>
              <torusGeometry args={[rad, idx === 0 ? 0.03 : 0.014, 10, 84]} />
              <meshBasicMaterial
                color={idx === 0 || idx === 3 ? '#FFB800' : '#FF8A00'}
                toneMapped={idx !== 2}
                transparent
                opacity={idx === 2 ? 0.55 : 0.94}
              />
            </mesh>
          )
        )}

        {/* Golden clock rim dust sparks */}
        <EmberParticles
          count={Math.round(44 * profile.particleMultiplier)}
          spreadX={dialRadius * 2.2}
          spreadY={dialRadius * 2.2}
          spreadZ={0.7}
          speed={0.08}
          size={0.016}
          color="#FFD07B"
          hdrMultiplier={2.1}
          includeFloorSparks={false}
          activeRef={isActiveRef}
        />

        {/* 72 Metallic Radial Calibration Ticks */}
        <instancedMesh ref={ticksRef} args={[undefined, undefined, CALIBRATION_TICKS]}>
          <boxGeometry args={[0.018, 0.13, 0.025]} />
          <meshBasicMaterial color="#FFB800" />
        </instancedMesh>

        {/* Glowing Central Pivot + Two Luminous Hands */}
        <group position={[0, 0, 0.08]}>
          <mesh position={[0, 0, 0.03]}>
            <sphereGeometry args={[0.16, 24, 24]} />
            <meshBasicMaterial color="#FFE599" toneMapped={false} />
          </mesh>

          <group ref={handRef}>
            <mesh position={[0, dialRadius * 0.52, 0.01]}>
              <boxGeometry args={[0.044, dialRadius * 1.04, 0.025]} />
              <meshBasicMaterial color="#FFCC4D" toneMapped={false} />
            </mesh>
          </group>

          <group ref={subHandRef}>
            <mesh position={[0, dialRadius * 0.36, 0.005]}>
              <boxGeometry args={[0.034, dialRadius * 0.72, 0.02]} />
              <meshBasicMaterial color="#FF8A00" toneMapped={false} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Curved Arc of 6 Suspended Epoch Tablets representing all 17 Milestones */}
      {TIMELINE_ARC_MARKERS.map((epochLabel, idx) => {
        const matchedInEpoch = allFilteredMilestones.filter((m) => m.arcIndex === idx);
        const allInEpoch = milestones.filter((m) => m.arcIndex === idx);
        const isSelectedMilestoneHere = matchedInEpoch.some(
          (m) => m.id === selectedMilestoneId
        );
        const leadMilestone = matchedInEpoch[0] ?? allInEpoch[0];
        const isMatched = matchedInEpoch.length > 0;
        const isFocused = focusedEpochIndex === idx || isSelectedMilestoneHere;

        return (
          <EpochTabletNode
            key={epochLabel}
            index={idx}
            epochLabel={epochLabel}
            milestone={leadMilestone}
            countInEpoch={isMatched ? matchedInEpoch.length : allInEpoch.length}
            isFocused={isFocused}
            isMatched={isMatched}
            scrollRef={scrollLocalRef}
            chamberActiveRef={isActiveRef}
            beamMat={beamMat}
            onSelect={() => {
              onSelectEpoch(idx);
              if (leadMilestone) {
                onSelectMilestone(leadMilestone);
              }
            }}
          />
        );
      })}

      {/* Center-Bottom Standing Silhouette inside 3 Concentric Golden Floor Rings */}
      <mesh
        ref={portraitRef}
        position={[0, portraitAnchorY, 1.38]}
        material={portraitMat}
      >
        <planeGeometry args={[portraitWidth, portraitHeight]} />
      </mesh>

      <EmberParticles
        count={Math.round(58 * profile.particleMultiplier)}
        spreadX={13}
        spreadY={7}
        spreadZ={5.5}
        speed={0.2}
        size={0.014}
        color="#FFB800"
        hdrMultiplier={1.85}
        floorY={-1.95}
        activeRef={isActiveRef}
      />

      <ChamberFloor
        y={-2.0}
        ringColor="#FF8A00"
        secondaryRingColor="#FFB800"
        glowColor="#FF8A00"
        glowOpacity={0.55}
        ringOpacity={0.92}
        hdrRings
      />
    </group>
  );
}
