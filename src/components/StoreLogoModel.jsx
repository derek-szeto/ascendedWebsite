import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ExtrudeGeometry, MathUtils, Path, Shape, Vector2 } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { LOGO_CENTER, LOGO_PATHS, LOGO_SCALE, LOGO_VIEWBOX } from '../data/ascendLogoPaths';

import { vertexShader, fragmentShader } from './storeHologramShader';

function worldPoint(point) {
  return new Vector2((point.x - LOGO_CENTER[0]) * LOGO_SCALE, (LOGO_CENTER[1] - point.y) * LOGO_SCALE);
}

function makeGeometry(part, pivot) {
  const document = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO_VIEWBOX}"><path d="${part.d}"/></svg>`);
  const shapes = document.paths.flatMap((path) => SVGLoader.createShapes(path)).map((source) => {
    const shape = new Shape(source.getPoints(28).map(worldPoint));
    shape.holes = source.holes.map((hole) => new Path(hole.getPoints(28).map(worldPoint)));
    return shape;
  });
  const geometry = new ExtrudeGeometry(shapes, {
    depth: part.depth,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: .022,
    bevelSize: .018,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geometry.translate(-pivot[0], -pivot[1], -part.depth / 2);
  return geometry;
}

export function LogoPiece({ part, active, reducedMotion, timeline }) {
  const ref = useRef(null);
  const surface = useRef(null);
  const entrance = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const pivot = useMemo(() => [
    (part.origin[0] - LOGO_CENTER[0]) * LOGO_SCALE,
    (LOGO_CENTER[1] - part.origin[1]) * LOGO_SCALE,
    part.group === 'seed' ? .055 : 0,
  ], [part]);
  const geometry = useMemo(() => makeGeometry(part, pivot), [part, pivot]);
  const duration = 1.15 + part.delay;

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    if (!ref.current) return;
    if (active && !reducedMotion) {
      if (entrance.current === 0) {
        ref.current.scale.set(.7, .08, 1);
        ref.current.position.z = pivot[2] - .3;
      }
      return;
    }
    // Freeze a rendered pose on pause; resetting it during a fade causes a snap.
    if (!reducedMotion && entrance.current > 0) { invalidate(); return; }
    // Initial idle and reduced-motion frames show the mature mark.
    if (reducedMotion || entrance.current > 0) entrance.current = duration;
    ref.current.scale.set(1, 1, 1);
    ref.current.rotation.set(0, 0, 0);
    ref.current.position.set(...pivot);
    invalidate();
  }, [active, reducedMotion, pivot, duration, invalidate]);

  useFrame((_, delta) => {
    if (timeline) {
      surface.current.uniforms.uTime.value = timeline.current;
      return;
    }
    if (!active || reducedMotion || !ref.current) return;
    surface.current.uniforms.uTime.value += Math.min(delta, .06);
    entrance.current = Math.min(duration, entrance.current + Math.min(delta, .06));
    const progress = MathUtils.clamp((entrance.current - part.delay) / 1.15, 0, 1);
    const reveal = 1 - Math.pow(1 - progress, 3);
    const growth = part.group === 'growth';
    const seed = part.group === 'seed';
    ref.current.scale.set(
      (growth ? .28 : seed ? .12 : .76) + reveal * (growth ? .72 : seed ? .88 : .24),
      (growth ? .06 : seed ? .12 : .4) + reveal * (growth ? .94 : seed ? .88 : .6),
      .82 + reveal * .18,
    );
    ref.current.rotation.y = (1 - reveal) * (growth ? .48 : pivot[0] > 0 ? -.35 : .35);
    ref.current.rotation.x = (1 - reveal) * (growth ? -.1 : -.3);
    ref.current.position.y = pivot[1] - (1 - reveal) * (seed ? .2 : .09);
    ref.current.position.z = pivot[2] - (1 - reveal) * .3;
  });

  const gold = part.group !== 'growth';

  return (
    <mesh ref={ref} geometry={geometry} position={pivot} name={`ascend-ed-${part.id}`}>
      <shaderMaterial ref={surface} attach="material-0" defines={gold ? { LOGO: 1, GOLD: 1 } : { LOGO: 1 }}
        vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={{ uTime: { value: 0 } }}
        transparent depthWrite={false} toneMapped={false} />
      <meshBasicMaterial attach="material-1" color={gold ? '#ffe199' : '#a6ffda'} transparent opacity={.8} toneMapped={false} />
    </mesh>
  );
}

export default function StoreLogoModel({ active = true, reducedMotion = false }) {
  const ref = useRef(null);
  const time = useRef(0);
  const entrance = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!ref.current) return;
    if (active && !reducedMotion) return;
    if (!reducedMotion && entrance.current > 0) { invalidate(); return; }
    if (reducedMotion || entrance.current > 0) entrance.current = 1.7;
    ref.current.rotation.set(-.035, -.16, -.015);
    ref.current.position.set(0, .03, 0);
    ref.current.scale.setScalar(1);
    invalidate();
  }, [active, reducedMotion, invalidate]);

  useFrame(({ pointer }, delta) => {
    if (!active || reducedMotion || !ref.current) return;
    const step = Math.min(delta, .06);
    time.current += step;
    entrance.current = Math.min(1.7, entrance.current + step);
    const reveal = 1 - Math.pow(1 - entrance.current / 1.7, 3);
    ref.current.rotation.y = MathUtils.damp(ref.current.rotation.y, -.16 - (1 - reveal) * .8 + Math.sin(time.current * .3) * .16 + pointer.x * .08, 5, step);
    ref.current.rotation.x = MathUtils.damp(ref.current.rotation.x, -.035 + Math.sin(time.current * .42) * .035 - pointer.y * .035, 4, step);
    ref.current.rotation.z = Math.sin(time.current * .36) * .018 - .015;
    ref.current.position.y = .03 + Math.sin(time.current * .75) * .065;
    ref.current.scale.setScalar(.84 + reveal * .16);
  });

  return (
    <group ref={ref} name="ascend-ed-logo" rotation={[-.035, -.16, -.015]}>
      {LOGO_PATHS.map((part) => <LogoPiece key={part.id} part={part} active={active} reducedMotion={reducedMotion} />)}
    </group>
  );
}
