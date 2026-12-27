import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {Studio} from './lib';
import {Bidi, Gumbur, Hapsu, P, Cilek, Vidi} from './NewChars';
const p: P = {t: 0.4, open: 0.55, blink: 0, look: [0, 0], brow: 0.5};
/** Dört yeni karakter yan yana */
export const Lineup: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(#fff6e4,#ffe6c2)', fontFamily: '"Baloo 2"', fontWeight: 800, color: '#3b1a5f'}}>
    <ThreeCanvas orthographic width={2400} height={1100} camera={{zoom: 138, position: [0, 0.6, 20]}} shadows="soft" gl={{antialias: true, toneMapping: THREE.NeutralToneMapping}}>
      <Studio /><ambientLight intensity={0.6} /><directionalLight position={[4, 8, 9]} intensity={1.8} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.03}><orthographicCamera attach="shadow-camera" args={[-12, 12, 12, -12, 1, 40]} /></directionalLight><directionalLight position={[-6, 4, -5]} intensity={1.4} color="#a9cdff" />
      <group position={[-6.4, 0, 0]} rotation={[0, 0.12, 0]}><Hapsu p={p} trunk={0.55} puff={0} flap={0.1} hands={[[-1.25, -0.2, 0.7], [1.25, -0.5, 0.7]]} /></group>
      <group position={[-2.2, 0, 0]} rotation={[0, 0.05, 0]}><Cilek p={p} star={0} heart={0} wob={0.3} hands={[[-1.5, 0.35, 0.3], [1.5, 0.35, 0.3]]} /></group>
      <group position={[2.2, 0.3, 0]} rotation={[0, -0.06, 0]}><Gumbur p={{...p, brow: 0.5}} squash={1} hands={[[-0.75, 0.15, 1.55], [0.75, 0.15, 1.55]]} /></group>
      <group position={[5.5, -0.15, 0]}><Vidi p={p} wing={[1.6, 0.4]} /></group><group position={[7.25, -0.6, 0.5]}><Bidi p={p} wing={[0.5, 1.5]} /></group>
    </ThreeCanvas>
    {[['1 · Hapşu', -6.4], ['2 · Çilekli Squishi', -2.2], ['3 · Gümbür', 2.2], ['4 · Vıdı ile Bıdı', 6.4]].map(([n, x]) => <div key={n} style={{position: 'absolute', width: 600, left: 1200 + Number(x) * 138 - 300, top: 950, textAlign: 'center', fontSize: 74, lineHeight: 1}}>{n}</div>)}
  </AbsoluteFill>
);
