import StoreSceneLifecycle from './StoreSceneLifecycle';
import { Canvas } from '@react-three/fiber';
import StoreLogoModel from './StoreLogoModel';

export default function StoreLogoScene({ active = true, reducedMotion = false, onReady, onError }) {
  return (
    <Canvas
      style={{ width: '100%', height: '100%' }}
      camera={{ position: [.45, .45, 8.8], fov: 39, near: .1, far: 30 }}
      dpr={1}
      frameloop={active && !reducedMotion ? 'always' : 'demand'}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ camera, gl }) => { camera.lookAt(0, -.05, 0); gl.setClearColor('#061b14', 0); }}
    >
      <ambientLight intensity={.65} />
      <hemisphereLight args={['#def5df', '#0c3928', 1.7]} />
      <directionalLight position={[3, 4, 5]} color="#fff0cf" intensity={3.8} />
      <directionalLight position={[-3, 1, 3]} color="#8cdbb7" intensity={2.4} />
      <directionalLight position={[1, 2, -3]} color="#f3d492" intensity={2} />
      <fog attach="fog" args={['#061b14', 10, 18]} />
      <group position={[0, .05, .12]}><StoreLogoModel active={active} reducedMotion={reducedMotion} /></group>
      <StoreSceneLifecycle active={active} reducedMotion={reducedMotion} onReady={onReady} onError={onError} />
    </Canvas>
  );
}
