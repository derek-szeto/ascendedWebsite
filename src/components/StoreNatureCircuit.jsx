import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, DoubleSide } from 'three';
import { makeStoreLeaf } from '../data/storeBotanicalGeometry';

// Large folded leaf sheets turn the logo into a sculptural botanical composition.
// These sit behind the mark and share one breeze rather than independent orbits.
const sheets = [
  { position: [-.3,-2.15,-1.4], rotation: [-.25,-.26,.88], scale: [2,2.8,1.4], color: '#1a6845', direction: 1 },
  { position: [.25,-2.1,-1.55], rotation: [.1,.25,-.82], scale: [2,3,1.4], color: '#4e8661', direction: -1 },
  { position: [-.2,-1.85,-1.9], rotation: [.12,-.22,.1], scale: [1.3,3.1,1.1], color: '#103e2a', direction: .45 },
];

function makeFoldedSheet() {
  const segments = 24;
  const columns = 6;
  const data = makeStoreLeaf(segments, columns);
  for (let vertex = 0; vertex < data.positions.length; vertex += 3) {
    const x = data.positions[vertex];
    const y = data.positions[vertex + 1];
    data.positions[vertex + 2] += Math.abs(x) * .52 + Math.sin(y * 1.9) * .15;
  }
  const leaf = new BufferGeometry();
  leaf.setAttribute('position', new BufferAttribute(data.positions, 3));
  leaf.setIndex(new BufferAttribute(data.indices, 1));
  leaf.computeVertexNormals();

  const veinPoints = [];
  const addPoint = (row, column) => {
    const index = (row * (columns + 1) + column) * 3;
    veinPoints.push(data.positions[index], data.positions[index + 1], data.positions[index + 2] + .018);
  };
  for (let row = 0; row < segments; row += 1) {
    addPoint(row, columns / 2);
    addPoint(row + 1, columns / 2);
  }
  for (const row of [6, 10, 14, 18]) {
    for (const column of [0, columns]) {
      addPoint(row, columns / 2);
      addPoint(row + 3, column);
    }
  }
  const veins = new BufferGeometry();
  veins.setAttribute('position', new BufferAttribute(Float32Array.from(veinPoints), 3));
  return { leaf, veins };
}

export default function StoreNatureCircuit({ active, reducedMotion }) {
  const groups = useRef([]);
  const elapsed = useRef(0);
  const geometry = useMemo(() => makeFoldedSheet(), []);
  useEffect(() => () => { geometry.leaf.dispose(); geometry.veins.dispose(); }, [geometry]);
  useFrame((_, delta) => {
    if (!active || reducedMotion) return;
    elapsed.current += Math.min(delta, .05);
    const breeze = Math.sin(elapsed.current * .42);
    const lift = Math.sin(elapsed.current * .34);
    groups.current.forEach((group, index) => {
      if (!group) return;
      const sheet = sheets[index];
      group.rotation.z = sheet.rotation[2] + breeze * .055 * sheet.direction;
      group.rotation.x = sheet.rotation[0] + lift * .045;
      group.rotation.y = sheet.rotation[1] + breeze * .05;
    });
  });
  return (
    <group>
      {sheets.map((sheet, index) => (
        <group key={index} ref={(group) => { groups.current[index] = group; }} position={sheet.position} rotation={sheet.rotation} scale={sheet.scale}>
          <mesh geometry={geometry.leaf}>
            <meshStandardMaterial color={sheet.color} side={DoubleSide} roughness={.55} metalness={.14} flatShading />
          </mesh>
          <lineSegments geometry={geometry.veins}>
            <lineBasicMaterial color="#dbc987" transparent opacity={.55} />
          </lineSegments>
        </group>
      ))}
    </group>
  );
}
