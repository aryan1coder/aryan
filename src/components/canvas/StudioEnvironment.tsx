'use client';

import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';

export default function StudioEnvironment({ resolution = 64 }: { resolution?: number }) {
  return (
    <Environment resolution={resolution} frames={1}>
      <group rotation={[-Math.PI / 4, 0, 0]}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFFFFF"
          position={[0, 6, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[12, 3.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.55}
          color="#38BDF8"
          position={[0, 3.2, -6]}
          scale={[9, 2.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.65}
          color="#7DD3FC"
          position={[-6, 2.4, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[7, 1.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.35}
          color="#BAE6FD"
          position={[6, 2.8, 3]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 1.8, 1]}
        />
        <Lightformer
          form="ring"
          intensity={0.95}
          color="#38BDF8"
          position={[0, -3.5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={9}
        />
      </group>
    </Environment>
  );
}
