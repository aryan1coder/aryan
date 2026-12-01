'use client';

import React from 'react';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';

export default function PostProcessingEffects() {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        luminanceThreshold={1.2}
        luminanceSmoothing={0.25}
        mipmapBlur
        intensity={0.78}
      />
      <Vignette eskil={false} offset={0.22} darkness={0.68} />
    </EffectComposer>
  );
}
