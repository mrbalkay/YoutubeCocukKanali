import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {Html5Audio, AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Captions} from './Caption';
import {Studio, V3, clamp, mix, smooth} from './lib';

export type Timeline = {total: number; frames: number; lines: {id: string; start: number; end: number; text: string}[]; cues: Record<string, number>; amp: number[]};

/** Piecewise track: at each [time, value] start easing toward value over d seconds */
export const track = <T extends number | V3>(t: number, keys: [number, T, number?][]): T => {
  let v: any = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [a, b, d = 0.3] = keys[i]; if (t <= a) break;
    const k = smooth((t - a) / d); v = Array.isArray(b) ? b.map((x, j) => mix(v[j], x, k)) : mix(v, b as number, k);
  }
  return v;
};
export const mouthAt = (tl: Timeline, f: number) => {
  const a = (i: number) => tl.amp[clamp(Math.round(i), 0, tl.amp.length - 1)] ?? 0;
  return clamp((a(f - 1) + 2 * a(f) + a(f + 1)) / 4 * 1.25);
};

const Rig: React.FC<{pos: V3; at: V3}> = ({pos, at}) => {
  const cam = useThree((s) => s.camera); cam.position.set(...pos); cam.lookAt(...at); cam.updateMatrixWorld(); return null;
};

export const Stage: React.FC<{tl: Timeline; audio: string; sky: string; cam: {pos: V3; at: V3}; hi: string; ink: string; env?: number; children: React.ReactNode; over?: React.ReactNode}> = ({tl, audio, sky, cam, hi, ink, env = 0.5, children, over}) => {
  const t = useCurrentFrame() / 30; const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: sky}}>
      <ThreeCanvas width={width} height={height} camera={{fov: 30, position: [0, 0.6, 18], near: 1, far: 120}} shadows="soft" gl={{antialias: true, toneMapping: THREE.NeutralToneMapping}}>
        <Rig {...cam} /><Studio intensity={env} /><ambientLight intensity={0.55} />
        <directionalLight position={[4, 8, 8]} intensity={1.9} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.03}>
          <orthographicCamera attach="shadow-camera" args={[-7, 7, 7, -7, 1, 40]} />
        </directionalLight>
        <directionalLight position={[-6, 4, -5]} intensity={1.5} color="#a9cdff" />
        {children}
      </ThreeCanvas>
      {over}
      <Captions lines={tl.lines} t={t} hi={hi} ink={ink} />
      <Html5Audio src={staticFile(audio)} />
    </AbsoluteFill>
  );
};
