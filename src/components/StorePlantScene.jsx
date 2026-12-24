import { useLayoutEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { LOGO_CENTER, LOGO_PATHS, LOGO_SCALE } from '../data/ascendLogoPaths';
import { LogoPiece } from './StoreLogoModel';
import StoreSceneLifecycle from './StoreSceneLifecycle';

const spine = (LOGO_CENTER[1] - 995) * LOGO_SCALE;
const root = (LOGO_CENTER[1] - 888) * LOGO_SCALE;
const [base, ...pages] = LOGO_PATHS.filter(part => part.group === 'book');
const growth = LOGO_PATHS.find(part => part.group === 'growth');
const bud = LOGO_PATHS.find(part => part.group === 'seed');
const budBase = (LOGO_CENTER[1] - bud.origin[1]) * LOGO_SCALE;

// Split the continuous cover at the binding so the halves pivot independently.
const book = [
  { ...base, id: 'left-cover', side: 1, d: 'M172 924C342 891 484 929 591 982Q610 999 627 999L627 1019Q603 1019 586 994C448 948 300 927 150 962Z' },
  { ...base, id: 'right-cover', side: -1, d: 'M627 999Q647 999 665 984C799 930 954 893 1084 924L1104 962C938 927 778 948 674 993Q653 1019 627 1019Z' },
  ...pages.map(part => ({ ...part, side: part.origin[0] < LOGO_CENTER[0] ? 1 : -1 })),
];

function BookSprout({ active, reducedMotion }) {
  const hinges = useRef([]);
  const leaves = useRef(null);
  const seed = useRef(null);
  const mark = useRef(null);
  const bridge = useRef(null);
  const start = useRef(0);
  const timeline = useRef(0);

  useLayoutEffect(() => {
    if (active) start.current = performance.now();
  }, [active]);

  useFrame(() => {
    const t = reducedMotion ? 5 : active ? (performance.now() - start.current) / 1000 : 0;
    timeline.current = t;
    const phase = (a, b) => MathUtils.smootherstep(t, a, b);
    const unfold = phase(.12, 1.95);
    mark.current.position.y = 1.28 * (1 - unfold);
    mark.current.rotation.y = (1 - unfold) * -.34 + .085 * Math.sin(t * 1.6);
    mark.current.rotation.x = (1 - unfold) * .38;
    book.forEach((part, i) => {
      const delay = part.delay * 2.3;
      const open = phase(.12 + delay, 1.52 + delay);
      hinges.current[i].rotation.z = -part.side * (1 - open) * (1.46 - part.delay * 2.5);
    });

    // A thin shoot connects the spine to the logo until the leaves unfurl.
    const rise = phase(1.68, 2.15);
    bridge.current.scale.y = rise;
    bridge.current.position.y = spine + (root - spine) * rise / 2;
    bridge.current.material.opacity = .95 * (1 - phase(3.4, 4.25));
    const grow = phase(2, 4.15);
    leaves.current.visible = grow > 0;
    leaves.current.scale.set(.09 + .91 * phase(2.45, 4.35), grow, .35 + .65 * grow);
    leaves.current.rotation.y = (1 - grow) * .68;
    leaves.current.rotation.z = .035 * Math.sin(t * 2.3) * (1 - phase(3.4, 4.5));
    const bloom = phase(3.65, 4.72);
    seed.current.visible = bloom > 0;
    seed.current.scale.setScalar(bloom);
    seed.current.position.y = budBase - .38 * (1 - bloom);
  });

  return (
    <group ref={mark} scale={1.08}>
      {book.map((part, i) => (
        <group key={part.id} position-y={spine} ref={node => { hinges.current[i] = node; }}>
          <group position-y={-spine}>
            <LogoPiece part={part} reducedMotion timeline={timeline} />
          </group>
        </group>
      ))}
      <mesh ref={bridge}>
        <cylinderGeometry args={[.026, .04, root - spine, 10]} />
        <meshBasicMaterial color="#a6ffda" transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={leaves} position-y={root}>
        <group position-y={-root}><LogoPiece part={growth} reducedMotion timeline={timeline} /></group>
      </group>
      <group ref={seed}>
        <group position-y={-budBase}><LogoPiece part={bud} reducedMotion timeline={timeline} /></group>
      </group>
    </group>
  );
}

export default function StorePlantScene({ reducedMotion = false, active = true, onReady, onError }) {
  return (
    <Canvas style={{ width: '100%', height: '100%' }} camera={{ position: [0, 0, 9], fov: 40, near: .1, far: 30 }} dpr={[1, 1.5]}
      frameloop={active && !reducedMotion ? 'always' : 'demand'}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearColor('#071a12', 0)}>
      <BookSprout active={active} reducedMotion={reducedMotion} />
      <StoreSceneLifecycle active={active} reducedMotion={reducedMotion} onReady={onReady} onError={onError} />
    </Canvas>
  );
}
