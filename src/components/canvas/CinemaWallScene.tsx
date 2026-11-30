'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAMBER_Y, PROFILE, PROJECTS } from '@/data/portfolio';
import { useCachedTexture } from '@/hooks/useCachedTexture';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';
import { createCinemaDisplayMaterial } from '@/lib/materials';
import { SCENE_CONFIG } from '@/lib/scene-config';
import { getTransparentFallbackTexture } from '@/lib/textures';
import { damp } from '@/lib/webgl';
import {
  createEnergyRibbonMaterial,
  createPortraitStageMaterial,
  createRadialGlowMaterial,
} from '@/shaders/atmosphere';
import type { Project, SceneProgress } from '@/types';
import ChamberFloor from '@/components/canvas/ChamberFloor';
import EmberParticles from '@/components/canvas/EmberParticles';

interface CinemaWallSceneProps {
  sceneProgressRef: React.MutableRefObject<SceneProgress>;
  selectedIndex: number;
  onSelectProject: (index: number) => void;
}

/**
 * 2-tier cylindrical layout matching Reference 3:
 * - Upper tier (3 towering screens: left-upper, center crown, right-upper)
 * - Lower tier (5 sweeping screens curving around the horizon)
 */
const GALLERY_SLOTS: { tier: 'upper' | 'lower'; theta: number; yOffset: number; scaleBoost: number }[] = [
  { tier: 'upper', theta: -0.78, yOffset: 2.02, scaleBoost: 1.0 },   // 01 Civic Air
  { tier: 'lower', theta: -0.96, yOffset: 0.24, scaleBoost: 0.98 },  // 02 Smart Mandi
  { tier: 'lower', theta: -0.46, yOffset: 0.28, scaleBoost: 1.0 },   // 03 Shiv Sweets
  { tier: 'upper', theta: 0.0, yOffset: 2.34, scaleBoost: 1.12 },    // 04 Vrindavan Palace (Crown)
  { tier: 'lower', theta: 0.0, yOffset: 0.34, scaleBoost: 1.0 },     // 05 Habit Tracker
  { tier: 'lower', theta: 0.46, yOffset: 0.28, scaleBoost: 1.0 },    // 06 TapDish
  { tier: 'upper', theta: 0.78, yOffset: 2.02, scaleBoost: 1.0 },    // 07 Farewell Portal
  { tier: 'lower', theta: 0.96, yOffset: 0.24, scaleBoost: 0.98 },   // 08 MP Web Studios
];

function computeSlotLocalTransform(
  index: number,
  isSelected: boolean,
  isPhone: boolean
) {
  const slot = GALLERY_SLOTS[index] ?? GALLERY_SLOTS[0]!;
  const radius = isPhone ? 4.6 : SCENE_CONFIG.gallery.arcRadius;
  const theta = slot.theta * (isPhone ? 0.72 : 1.0);
  const pullForward = isSelected ? 1.4 : 0;

  // Radial pull inward toward Aryan/camera (+1.4 along radial normal + Z)
  const rEffective = radius - pullForward * 0.72;
  const x = Math.sin(theta) * rEffective * (isPhone ? 0.58 : 1.04);
  const z = 1.85 - Math.cos(theta) * radius * (isPhone ? 0.68 : 1.0) + pullForward;
  const y = (isPhone ? (slot.tier === 'upper' ? 1.95 : 0.28) : slot.yOffset) + (isSelected ? 0.12 : 0);

  const rotY = -theta * (isPhone ? 0.65 : 0.88);
  const baseScale = isPhone ? 0.62 : slot.scaleBoost;
  const scale = baseScale * (isSelected ? 1.15 : 1.0);

  return { x, y, z, rotY, scale };
}

function createCurvedScreenGeometries(width: number, height: number, arcRadius: number, depth = 0.1) {
  const segW = 12;
  const frontGeo = new THREE.PlaneGeometry(width, height, segW, 1);
  const fPos = frontGeo.attributes.position;
  if (fPos) {
    for (let i = 0; i < fPos.count; i++) {
      const x = fPos.getX(i);
      const sag = Math.max(0, arcRadius - Math.sqrt(Math.max(0.01, arcRadius * arcRadius - x * x)));
      fPos.setZ(i, sag);
    }
    frontGeo.computeVertexNormals();
  }

  const chassisGeo = new THREE.BoxGeometry(width + 0.09, height + 0.09, depth, segW, 1, 1);
  const cPos = chassisGeo.attributes.position;
  if (cPos) {
    for (let i = 0; i < cPos.count; i++) {
      const x = cPos.getX(i);
      const z = cPos.getZ(i);
      const sag = Math.max(0, arcRadius - Math.sqrt(Math.max(0.01, arcRadius * arcRadius - x * x)));
      cPos.setZ(i, z + sag - depth * 0.56);
    }
    chassisGeo.computeVertexNormals();
  }

  const rimGeo = new THREE.PlaneGeometry(width + 0.15, height + 0.15, segW, 1);
  const rPos = rimGeo.attributes.position;
  if (rPos) {
    for (let i = 0; i < rPos.count; i++) {
      const x = rPos.getX(i);
      const sag = Math.max(0, arcRadius - Math.sqrt(Math.max(0.01, arcRadius * arcRadius - x * x)));
      rPos.setZ(i, sag - 0.014);
    }
    rimGeo.computeVertexNormals();
  }

  return { frontGeo, chassisGeo, rimGeo };
}

interface CinemaMonolithProps {
  project: Project;
  index: number;
  isSelected: boolean;
  chamberActiveRef: React.MutableRefObject<boolean>;
  frontGeo: THREE.PlaneGeometry;
  chassisGeo: THREE.BoxGeometry;
  rimGeo: THREE.PlaneGeometry;
  onSelect: () => void;
}

function CinemaMonolith({
  project,
  index,
  isSelected,
  chamberActiveRef,
  frontGeo,
  chassisGeo,
  rimGeo,
  onSelect,
}: CinemaMonolithProps) {
  const groupRef = useRef<THREE.Group>(null);
  const initRef = useRef(false);
  const loadedPoster = useCachedTexture(project.posterPath);
  const posterTexture = loadedPoster ?? getTransparentFallbackTexture();

  const displayMat = useMemo(
    () => createCinemaDisplayMaterial({ texture: posterTexture, selected: isSelected }),
    [posterTexture, isSelected]
  );

  useEffect(() => {
    return () => {
      displayMat.dispose();
    };
  }, [displayMat]);

  useFrame((state, delta) => {
    if (!chamberActiveRef.current) return;
    const dt = Math.min(delta, 0.05);
    const g = groupRef.current;
    if (!g) return;

    const isPhone = state.viewport.aspect < 0.72;
    const target = computeSlotLocalTransform(index, isSelected, isPhone);

    if (!initRef.current) {
      g.position.set(target.x, target.y, target.z);
      g.rotation.y = target.rotY;
      g.scale.setScalar(target.scale);
      initRef.current = true;
    } else {
      g.position.x = damp(g.position.x, target.x, 7.5, dt);
      g.position.y = damp(g.position.y, target.y, 7.5, dt);
      g.position.z = damp(g.position.z, target.z, 7.5, dt);
      g.rotation.y = damp(g.rotation.y, target.rotY, 7.5, dt);
      g.scale.setScalar(damp(g.scale.x, target.scale, 7.5, dt));
    }
  });

  const rimColor = isSelected
    ? project.accentColor
    : index % 3 === 0
      ? '#FF3B00'
      : index % 3 === 1
        ? '#38BDF8'
        : '#FFB800';

  return (
    <group
      ref={groupRef}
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
      {/* Smoked obsidian glass monolith housing */}
      <mesh geometry={chassisGeo}>
        <meshStandardMaterial
          color="#0B0B10"
          metalness={0.82}
          roughness={0.2}
          envMapIntensity={1.55}
        />
      </mesh>

      {/* Luminous crimson / cyan / gold edge rim */}
      <mesh geometry={rimGeo}>
        <meshBasicMaterial
          color={rimColor}
          toneMapped={!isSelected}
          transparent
          opacity={isSelected ? 0.98 : 0.38}
        />
      </mesh>

      {/* Custom 16:9 Project Poster Face */}
      <mesh geometry={frontGeo} position={[0, 0, 0.016]} material={displayMat} />
    </group>
  );
}

const BEAM_SEGMENTS = 24;
const BEAM_RADIAL = 6;

/**
 * Reference 3 — PROJECTS Curved Multi-Tier 3D Cinema Wall:
 * - 8 custom 16:9 project poster screens arranged in a 2-tier curved cylinder
 * - Center floating figure (/me/aryan-floating-back.png) hovering above glowing white/orange floor rings
 * - Scroll-driven wall rotation + golden-orange 3D energy beam curving from Aryan's core onto the active pulled-forward screen
 */
export default function CinemaWallScene({
  sceneProgressRef,
  selectedIndex,
  onSelectProject,
}: CinemaWallSceneProps) {
  const profile = useDeviceProfile();
  const loadedFloating = useCachedTexture(PROFILE.portraits.floatingBack);
  const floatingTexture = loadedFloating ?? getTransparentFallbackTexture();

  const chamberRef = useRef<THREE.Group>(null);
  const isActiveRef = useRef(false);
  const rigRef = useRef<THREE.Group>(null);
  const portraitRef = useRef<THREE.Mesh>(null);
  const beamMeshRef = useRef<THREE.Mesh>(null);
  const impactOrbRef = useRef<THREE.Mesh>(null);
  const beamEndSmoothRef = useRef(new THREE.Vector3(0, 1.8, -3.5));
  const beamCacheRef = useRef({ x: 999, y: 999, z: 999, sy: 999 });

  const { frontGeo, chassisGeo, rimGeo } = useMemo(() => {
    const { cardWidth, cardHeight, arcRadius } = SCENE_CONFIG.gallery;
    return createCurvedScreenGeometries(cardWidth, cardHeight, arcRadius, 0.12);
  }, []);

  const portraitMat = useMemo(() => {
    return createPortraitStageMaterial(getTransparentFallbackTexture(), {
      rimColor: '#FF8A00',
      goldColor: '#FFB800',
      rimStrength: 0.54,
      fadeStart: 0.0,
      fadeEnd: 0.0,
      radialEdgeFade: 0.0,
      opacity: 1,
    });
  }, []);

  const backlightMat = useMemo(() => createRadialGlowMaterial('#FF8A00', 0.36), []);

  // Zero-allocation pre-built tube BufferGeometry for the glowing energy beam
  const beamGeo = useMemo(() => {
    const vertCount = (BEAM_SEGMENTS + 1) * (BEAM_RADIAL + 1);
    const positions = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices: number[] = [];

    for (let i = 0; i <= BEAM_SEGMENTS; i++) {
      const u = i / BEAM_SEGMENTS;
      for (let j = 0; j <= BEAM_RADIAL; j++) {
        const v = j / BEAM_RADIAL;
        const idx = i * (BEAM_RADIAL + 1) + j;
        uvs[idx * 2] = u;
        uvs[idx * 2 + 1] = v;
      }
    }

    for (let i = 0; i < BEAM_SEGMENTS; i++) {
      for (let j = 0; j < BEAM_RADIAL; j++) {
        const a = i * (BEAM_RADIAL + 1) + j;
        const b = (i + 1) * (BEAM_RADIAL + 1) + j;
        const c = (i + 1) * (BEAM_RADIAL + 1) + (j + 1);
        const d = i * (BEAM_RADIAL + 1) + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }, []);

  const beamMat = useMemo(
    () =>
      createEnergyRibbonMaterial({
        coreColor: '#FFE07A',
        edgeColor: '#FF3B00',
        hdrBoost: 2.05,
        speed: 1.15,
        progress: 1.0,
        opacity: 0.95,
      }),
    []
  );

  // Reusable scratch vectors for zero-GC beam curve updates
  const scratch = useMemo(
    () => ({
      p0: new THREE.Vector3(),
      p1: new THREE.Vector3(),
      p2: new THREE.Vector3(),
      pt: new THREE.Vector3(),
      nextPt: new THREE.Vector3(),
      tangent: new THREE.Vector3(),
      normal: new THREE.Vector3(),
      binormal: new THREE.Vector3(),
      up: new THREE.Vector3(0, 1, 0),
      fallbackUp: new THREE.Vector3(1, 0, 0),
    }),
    []
  );

  useEffect(() => {
    return () => {
      frontGeo.dispose();
      chassisGeo.dispose();
      rimGeo.dispose();
      portraitMat.dispose();
      backlightMat.dispose();
      beamGeo.dispose();
      beamMat.dispose();
    };
  }, [frontGeo, chassisGeo, rimGeo, portraitMat, backlightMat, beamGeo, beamMat]);

  useFrame((state, delta) => {
    const chamber = chamberRef.current;
    if (!chamber) return;
    const p = sceneProgressRef.current;
    const isVisible = Math.abs(p.activeCameraY - CHAMBER_Y.projects) < 19;
    isActiveRef.current = isVisible;
    chamber.visible = isVisible;
    if (!isVisible) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isPhone = state.viewport.aspect < 0.72;
    const activeSlot = GALLERY_SLOTS[selectedIndex] ?? GALLERY_SLOTS[0]!;

    // Update floating figure texture & gentle levitation above floor rings
    const pMat = portraitRef.current?.material as THREE.ShaderMaterial | undefined;
    if (pMat?.uniforms.uMap && pMat.uniforms.uMap.value !== floatingTexture) {
      pMat.uniforms.uMap.value = floatingTexture;
    }
    if (pMat?.uniforms.uTime) pMat.uniforms.uTime.value = t;

    const floatY = profile.prefersReducedMotion ? 0 : Math.sin(t * 1.45) * 0.075;
    if (portraitRef.current) {
      portraitRef.current.position.y = -0.55 + floatY;
    }

    // Rotate curved cinema wall smoothly to spotlight each project sequentially
    const targetRigYaw = activeSlot.theta * (isPhone ? 0.35 : 0.44);
    if (rigRef.current) {
      rigRef.current.rotation.y = damp(rigRef.current.rotation.y, targetRigYaw, 6, dt);
    }

    // Compute live chamber-space endpoint of the active screen for the golden-orange energy beam
    const localTarget = computeSlotLocalTransform(selectedIndex, true, isPhone);
    const rigYaw = rigRef.current?.rotation.y ?? 0;
    const cosY = Math.cos(rigYaw);
    const sinY = Math.sin(rigYaw);
    const targetWorldX = localTarget.x * cosY + localTarget.z * sinY;
    const targetWorldY = localTarget.y;
    const targetWorldZ = -localTarget.x * sinY + localTarget.z * cosY;

    beamEndSmoothRef.current.x = damp(beamEndSmoothRef.current.x, targetWorldX, 10, dt);
    beamEndSmoothRef.current.y = damp(beamEndSmoothRef.current.y, targetWorldY, 10, dt);
    beamEndSmoothRef.current.z = damp(beamEndSmoothRef.current.z, targetWorldZ + 0.08, 10, dt);

    // Update beam curve vertices in-place only when endpoints move (zero allocations & zero idle GPU uploads)
    const { p0, p1, p2, pt, nextPt, tangent, normal, binormal, up, fallbackUp } = scratch;
    const startY = 0.14 + floatY;
    p0.set(0, startY, 1.82); // Aryan's floating core / outstretched arms center
    p2.copy(beamEndSmoothRef.current);

    const beamMesh = beamMeshRef.current;
    const bc = beamCacheRef.current;
    const moved =
      Math.abs(bc.x - p2.x) > 0.004 ||
      Math.abs(bc.y - p2.y) > 0.004 ||
      Math.abs(bc.z - p2.z) > 0.004 ||
      Math.abs(bc.sy - startY) > 0.004;

    if (moved) {
      bc.x = p2.x;
      bc.y = p2.y;
      bc.z = p2.z;
      bc.sy = startY;

      p1.set(
        (p0.x + p2.x) * 0.5,
        Math.max(p0.y, p2.y) * 0.55 + 0.58,
        (p0.z + p2.z) * 0.5
      );

      const activeBeamGeo = beamMesh?.geometry;
      const posAttr = activeBeamGeo?.attributes.position as THREE.BufferAttribute | undefined;
      if (posAttr) {
        const arr = posAttr.array as Float32Array;

        for (let i = 0; i <= BEAM_SEGMENTS; i++) {
          const u = i / BEAM_SEGMENTS;
          const inv = 1 - u;
          pt.set(
            inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x,
            inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y,
            inv * inv * p0.z + 2 * inv * u * p1.z + u * u * p2.z
          );

          const u2 = Math.min(1, u + 0.02);
          const inv2 = 1 - u2;
          if (i < BEAM_SEGMENTS) {
            nextPt.set(
              inv2 * inv2 * p0.x + 2 * inv2 * u2 * p1.x + u2 * u2 * p2.x,
              inv2 * inv2 * p0.y + 2 * inv2 * u2 * p1.y + u2 * u2 * p2.y,
              inv2 * inv2 * p0.z + 2 * inv2 * u2 * p1.z + u2 * u2 * p2.z
            );
            tangent.subVectors(nextPt, pt).normalize();
          }

          const refAxis = Math.abs(tangent.y) > 0.92 ? fallbackUp : up;
          normal.crossVectors(tangent, refAxis).normalize();
          binormal.crossVectors(tangent, normal).normalize();

          const radius = 0.036 * (1 - u * 0.25);

          for (let j = 0; j <= BEAM_RADIAL; j++) {
            const angle = (j / BEAM_RADIAL) * Math.PI * 2;
            const c = Math.cos(angle) * radius;
            const s = Math.sin(angle) * radius;
            const idx = (i * (BEAM_RADIAL + 1) + j) * 3;
            arr[idx] = pt.x + normal.x * c + binormal.x * s;
            arr[idx + 1] = pt.y + normal.y * c + binormal.y * s;
            arr[idx + 2] = pt.z + normal.z * c + binormal.z * s;
          }
        }
        posAttr.needsUpdate = true;
      }
    }

    const activeBeamMat = beamMesh?.material as THREE.ShaderMaterial | undefined;
    if (activeBeamMat?.uniforms.uTime) {
      activeBeamMat.uniforms.uTime.value = t;
    }

    if (impactOrbRef.current) {
      impactOrbRef.current.position.copy(beamEndSmoothRef.current);
      const pulse = 0.9 + 0.2 * Math.sin(t * 4.5);
      impactOrbRef.current.scale.setScalar(pulse);
    }
  });

  const portraitHeight = 3.0;
  const portraitWidth = portraitHeight * (1792 / 2400);

  return (
    <group ref={chamberRef} position={[0, CHAMBER_Y.projects, 0]}>
      <pointLight position={[0, 4.0, -1.2]} color="#FFB800" intensity={14} distance={26} />
      <pointLight position={[-5.0, 1.8, 2.2]} color="#FF3B00" intensity={7} distance={22} />
      <pointLight position={[5.0, 1.8, 2.2]} color="#38BDF8" intensity={5.5} distance={22} />

      <mesh position={[0, 0.9, -5.8]} material={backlightMat}>
        <planeGeometry args={[20, 10]} />
      </mesh>

      {/* Overhead metallic architectural soffit crown matching Reference 3 */}
      <group position={[0, 4.15, -3.45]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <torusGeometry args={[4.1, 0.055, 16, 120]} />
          <meshStandardMaterial
            color="#262830"
            metalness={0.94}
            roughness={0.18}
            emissive="#FF8A00"
            emissiveIntensity={0.25}
          />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <torusGeometry args={[4.1, 0.015, 12, 120]} />
          <meshBasicMaterial color="#FFB800" transparent opacity={0.55} />
        </mesh>
      </group>

      {/* 2-Tier Curved Cylindrical Wall of 8 Project Poster Screens */}
      <group ref={rigRef}>
        {PROJECTS.map((project, idx) => (
          <CinemaMonolith
            key={project.id}
            project={project}
            index={idx}
            isSelected={selectedIndex === idx}
            chamberActiveRef={isActiveRef}
            frontGeo={frontGeo}
            chassisGeo={chassisGeo}
            rimGeo={rimGeo}
            onSelect={() => onSelectProject(idx)}
          />
        ))}
      </group>

      {/* Scroll-Driven Glowing Golden-Orange 3D Energy Beam + Impact Orb */}
      <mesh ref={beamMeshRef} geometry={beamGeo} material={beamMat} frustumCulled={false} />
      <mesh ref={impactOrbRef}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshBasicMaterial color="#FFE49E" toneMapped={false} />
      </mesh>

      {/* Center Floating Figure (/me/aryan-floating-back.png) hovering cleanly above glowing rings */}
      <mesh ref={portraitRef} position={[0, -0.55, 1.85]} material={portraitMat}>
        <planeGeometry args={[portraitWidth, portraitHeight]} />
      </mesh>

      <EmberParticles
        count={Math.round(56 * profile.particleMultiplier)}
        spreadX={15}
        spreadY={7}
        spreadZ={6}
        speed={0.2}
        size={0.015}
        color="#FF8A00"
        hdrMultiplier={1.85}
        floorY={-1.95}
        activeRef={isActiveRef}
      />

      <ChamberFloor
        y={-2.02}
        ringColor="#FF8A00"
        secondaryRingColor="#FFFFFF"
        glowColor="#FF3B00"
        glowOpacity={0.52}
        ringOpacity={0.95}
        hdrRings
      />
    </group>
  );
}
