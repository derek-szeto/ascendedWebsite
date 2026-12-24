import StoreSceneLifecycle from './StoreSceneLifecycle';
import { Canvas } from '@react-three/fiber';
import StoreLogoModel from './StoreLogoModel';

export default function StoreLogoScene({ active = true, reducedMotion = false, onReady, onError }) {
  return (
    <Canvas
      style={{ width: '100%', height: '100%' }}
      camera={{ position: [.45, .45, 8.8], fov: 39, near: .1, far: 30 }}
      dpr={[1, 1.5]}
      frameloop={active && !reducedMotion ? 'always' : 'demand'}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ camera, gl }) => { camera.lookAt(0, -.05, 0); gl.setClearColor('#061b14', 0); }}
    >
      <group position={[0, .05, .12]}><StoreLogoModel active={active} reducedMotion={reducedMotion} /></group>
      <StoreSceneLifecycle active={active} reducedMotion={reducedMotion} onReady={onReady} onError={onError} />
    </Canvas>
  );
}
