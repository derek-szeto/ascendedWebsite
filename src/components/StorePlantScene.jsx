import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, Object3D, TubeGeometry, Vector3 } from 'three';
import StoreSceneLifecycle from './StoreSceneLifecycle';
import { makeStoreLeaf } from '../data/storeBotanicalGeometry';
import { vertexShader, fragmentShader } from './storeHologramShader';

const fronds = [
  { points: [[4.9,-4.7,-.7],[.7,-1.8,.3],[3.5,.9,-.3],[1.5,3.7,-.6],[3.4,5.2,-1]], count: 7, size: 1.6, opacity: 1 },
  { points: [[-5.4,-5.4,-1],[-4.2,-4.4,-.8],[-4.8,-3,-.8],[-4.9,-1.1,-1]], count: 3, size: .95, opacity: .18 },
].map((frond) => ({ ...frond, curve: new CatmullRomCurve3(frond.points.map((point) => new Vector3(...point))) }));
const vein = new CatmullRomCurve3(Array.from({ length: 9 }, (_, index) => {
  const t = index / 8;
  return new Vector3(0, t * 1.6, Math.sin(Math.PI * t) * .26 + .016);
}));

function Frond({ frond, leafGeometry, veinGeometry, time }) {
  const leaves = useRef(null);
  const veins = useRef(null);
  const nodes = useRef(null);
  const uniforms = useMemo(() => ({ uTime: time, uOpacity: { value: frond.opacity } }), [time, frond]);
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    if (!leaves.current || !veins.current || !nodes.current) return;
    const transform = new Object3D();
    for (let index = 0; index < frond.count; index += 1) {
      const t = .12 + index / (frond.count - 1) * .8;
      const tangent = frond.curve.getTangentAt(t);
      const side = index % 2 === 0 ? 1 : -1;
      transform.position.copy(frond.curve.getPointAt(t));
      transform.rotation.set(.16 + t * .1, side * .34, Math.atan2(-tangent.x, tangent.y) + side * (.72 + t * .3));
      const size = frond.size * (.55 + Math.sin(t * Math.PI) * .45);
      transform.scale.set(size * 1.35, size, size * .85);
      transform.updateMatrix();
      leaves.current.setMatrixAt(index, transform.matrix);
      veins.current.setMatrixAt(index, transform.matrix);
      nodes.current.setMatrixAt(index, transform.matrix);
    }
    leaves.current.instanceMatrix.needsUpdate = true;
    veins.current.instanceMatrix.needsUpdate = true;
    nodes.current.instanceMatrix.needsUpdate = true;
    invalidate();
  }, [frond, invalidate]);

  return (
    <group>
      <mesh>
        <tubeGeometry args={[frond.curve, 64, .012, 5, false]} />
        <meshBasicMaterial color="#80d7aa" transparent opacity={frond.opacity * .45} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
      <instancedMesh ref={leaves} args={[leafGeometry, undefined, frond.count]} frustumCulled={false}>
        <shaderMaterial uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
          transparent depthWrite={false} side={DoubleSide} forceSinglePass blending={AdditiveBlending} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={veins} args={[veinGeometry, undefined, frond.count]} frustumCulled={false}>
        <meshBasicMaterial color="#e0d29a" transparent opacity={frond.opacity * .7} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={nodes} args={[undefined, undefined, frond.count]} frustumCulled={false}>
        <planeGeometry args={[.045, .045]} />
        <meshBasicMaterial color="#e8c779" transparent opacity={frond.opacity * .85} side={DoubleSide} forceSinglePass depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function Canopy({ active, reducedMotion }) {
  const main = useRef(null);
  const secondary = useRef(null);
  const elapsed = useRef(0);
  const time = useMemo(() => ({ value: 0 }), []);
  const viewport = useThree((state) => state.viewport);
  const compact = viewport.width < viewport.height;
  const scale = compact ? viewport.width / 5.8 : viewport.height / 7.5;
  const geometry = useMemo(() => {
    const data = makeStoreLeaf();
    const leaf = new BufferGeometry();
    leaf.setAttribute('position', new BufferAttribute(data.positions, 3));
    leaf.setAttribute('uv', new BufferAttribute(data.uvs, 2));
    leaf.setIndex(new BufferAttribute(data.indices, 1));
    leaf.computeVertexNormals();
    return { leaf, vein: new TubeGeometry(vein, 16, .006, 4, false) };
  }, []);
  useEffect(() => () => { geometry.leaf.dispose(); geometry.vein.dispose(); }, [geometry]);
  useFrame((_, delta) => {
    if (!active || reducedMotion) return;
    elapsed.current += Math.min(delta, .05);
    time.value = elapsed.current;
    const wind = Math.sin(elapsed.current * .45);
    if (main.current) {
      main.current.rotation.z = wind * .035;
      main.current.rotation.y = Math.sin(elapsed.current * .28) * .12;
      main.current.rotation.x = Math.sin(elapsed.current * .32) * .045;
    }
    if (secondary.current) secondary.current.rotation.z = Math.sin(elapsed.current * .45 + .45) * .025;
  });
  return (
    <group position={[compact ? viewport.width * .14 : viewport.width * .05, compact ? -viewport.height * .2 : 0, -.35]} scale={scale}>
      <group ref={main}><Frond frond={fronds[0]} leafGeometry={geometry.leaf} veinGeometry={geometry.vein} time={time} /></group>
      <group ref={secondary}><Frond frond={fronds[1]} leafGeometry={geometry.leaf} veinGeometry={geometry.vein} time={time} /></group>
    </group>
  );
}

export default function StorePlantScene({ reducedMotion = false, active = true, onReady, onError }) {
  return (
    <Canvas style={{ width: '100%', height: '100%' }} camera={{ position: [0,0,9], fov: 40, near: .1, far: 30 }} dpr={1}
      frameloop={active && !reducedMotion ? 'always' : 'demand'}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearColor('#071a12', 0)}>
      <ambientLight intensity={.8} />
      <hemisphereLight args={['#d8ead2', '#071a12', 1.3]} />
      <directionalLight position={[2,4,6]} color="#f5e6bf" intensity={1.8} />
      <Canopy active={active} reducedMotion={reducedMotion} />
      <StoreSceneLifecycle active={active} reducedMotion={reducedMotion} onReady={onReady} onError={onError} />
    </Canvas>
  );
}
