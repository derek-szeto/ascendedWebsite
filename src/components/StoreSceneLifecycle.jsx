import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

// Only remove the fallback after the model has participated in a rendered frame.
export default function StoreSceneLifecycle({ active, reducedMotion, onReady, onError }) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const rendered = useRef(false);
  const frame = useRef(null);

  useFrame(() => {
    if (rendered.current) return;
    rendered.current = true;
    frame.current = requestAnimationFrame(() => onReady?.());
  });

  useEffect(() => {
    const lost = (event) => {
      event.preventDefault();
      onError?.(new Error('Store model WebGL context lost'));
    };
    gl.domElement.addEventListener('webglcontextlost', lost);
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', lost);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      rendered.current = false;
    };
  }, [gl, onError]);
  useEffect(() => { invalidate(); }, [active, reducedMotion, invalidate]);
  return null;
}
