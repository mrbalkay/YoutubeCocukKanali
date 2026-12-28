import {Composition, Still, AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {Cepi, cepiIdle} from './Cepi';
import {Zuppi} from './Zuppi';
import {CepiShort, CepiWorld} from './CepiShort';
import {ZuppiShort, Bathroom} from './ZuppiShort';
import cepi from './cepi.json';
import zuppi from './zuppi.json';
import {Studio, Face, V3} from './lib';
import {Banana, Brush} from './Props';
import {DOGUM, Dogum, Kapak, Profil, Banner} from './Dogum';
import {DATA} from './Kapi';
import {HIKAYELER, Ornek} from './Hikayeler';
import {Lineup} from './Lineup';
import {Tanitim} from './Tanitim';
import tanitim from './tanitim.json';

const F = (p: Partial<Face>): Face => ({open: 0, smile: 1, blink: 0, look: [0, 0], brow: 0.4, wide: 0, ...p});
const Lights = () => (<>
  <Studio /><ambientLight intensity={0.55} />
  <directionalLight position={[4, 8, 8]} intensity={1.9} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.03}><orthographicCamera attach="shadow-camera" args={[-12, 12, 12, -12, 1, 40]} /></directionalLight>
  <directionalLight position={[-6, 4, -5]} intensity={1.5} color="#a9cdff" />
</>);
const gl = {antialias: true, toneMapping: THREE.NeutralToneMapping};

/** Karakter tanıtım görseli */
const Hero: React.FC<{who: 'cepi' | 'zuppi'}> = ({who}) => (
  <AbsoluteFill style={{background: who === 'cepi' ? 'linear-gradient(#5fb4f0 0%, #c9ecff 55%, #fff4d8 75%)' : '#ffb3d1'}}>
    <ThreeCanvas width={1600} height={2000} camera={{fov: 30, position: [0, 0.9, 14]}} shadows="soft" gl={gl}><Lights />
      {who === 'cepi' ? <><CepiWorld t={0.3} /><group position={[0, -0.15, 0]} rotation={[0, -0.12, 0]}><Cepi pose={{...cepiIdle(0), l: [-1.65, 1.1, 0.4], r: [1.55, 0.35, 1.0], stretch: 1, pocket: 0.3, face: F({open: 0.8, brow: 0.8})}}><group position={[1.75, 0.82, 1.3]} rotation={[0, 0.2, 0.3]} scale={0.9}><Banana /></group></Cepi></group></>
        : <><Bathroom t={0.4} /><group position={[0, -0.2, 0]} rotation={[0, -0.08, 0.04]}><Zuppi pose={{t: 0.3, l: [-1.5, 0.9, 0.6], r: [1.62, 0.0, 1.3], stretch: 1, antenna: 0.12, glow: '#ffe14d', face: F({open: 0.8, brow: 0.9})}}><group position={[1.5, 0.72, 1.3]} rotation={[0, 0.35, -0.15]}><Brush paste /></group></Zuppi></group></>}
    </ThreeCanvas>
  </AbsoluteFill>
);

/** Duygu ve poz tablosu */
const Sheet: React.FC<{who: 'cepi' | 'zuppi'}> = ({who}) => {
  const moods: [string, Face, V3, V3][] = [
    ['Mutlu', F({open: 0.85, brow: 0.8}), [-1.6, 1.1, 0.4], [1.6, 1.1, 0.4]],
    ['Şaşkın', F({open: 0.6, smile: -0.1, brow: 1.1, wide: 1}), [-1.0, 0.15, 1.35], [1.0, 0.15, 1.35]],
    ['Meraklı', F({open: 0.05, smile: 0.4, look: [0.8, 0.6], brow: 0.9}), [-1.6, -0.5, 0.5], [0.75, -0.05, 1.55]],
    ['Üzgün', F({open: 0.03, smile: -0.9, look: [0, -0.7], brow: 0.9, blink: 0.25}), [-1.5, -0.8, 0.5], [1.5, -0.8, 0.5]],
    ['Muzip', F({open: 0.35, smile: 1.1, look: [-0.8, 0], brow: -0.9, blink: 0.4}), [-0.45, -0.3, 1.5], [0.45, -0.3, 1.5]],
    ['Uykulu', F({open: 0.12, smile: 0.3, blink: 0.97, brow: 0.2}), [-1.55, -0.6, 0.5], [1.55, -0.6, 0.5]],
  ];
  const ink = who === 'cepi' ? '#4a1d86' : '#3b1a8f';
  return (
    <AbsoluteFill style={{background: who === 'cepi' ? '#ffe9bd' : '#d9f9f1', fontFamily: '"Baloo 2"', fontWeight: 800, color: ink}}>
      <ThreeCanvas orthographic width={1920} height={1400} camera={{zoom: 128, position: [0, 0, 20]}} shadows="soft" gl={gl}><Lights />
        {moods.map(([n, face, l, r], i) => { const p: V3 = [((i % 3) - 1) * 4.7, i < 3 ? 2.35 : -2.6, 0];
          return <group key={n} position={p} scale={who === 'cepi' ? 0.9 : 0.88}>{who === 'cepi' ? <Cepi pose={{face, l, r, stretch: 1, pocket: 0.15}} /> : <Zuppi pose={{face, l, r, stretch: 1, antenna: 0.1, glow: '#ffe14d', t: i * 0.3}} />}</group>; })}
      </ThreeCanvas>
      {moods.map(([n], i) => <div key={n} style={{position: 'absolute', width: 600, left: 960 + ((i % 3) - 1) * 602 - 300, top: i < 3 ? 650 : 1285, textAlign: 'center', fontSize: 58, lineHeight: 1}}>{n}</div>)}
    </AbsoluteFill>
  );
};
export const Root = () => (<>
  <Composition id="Dogum" component={Dogum} width={1920} height={1080} fps={30} durationInFrames={DOGUM.frames} />
  <Composition id="Ornek" component={Ornek} width={1080} height={1920} fps={30} durationInFrames={DATA[7].frames} />
  <Still id="Profil" component={Profil} width={1080} height={1080} />
  <Still id="Banner" component={Banner} width={2560} height={1440} />
  <Still id="DogumKapak" component={Kapak} width={1920} height={1080} />
  {HIKAYELER.map(({id, C, frames}) => <Composition key={id} id={id} component={C} width={1080} height={1920} fps={30} durationInFrames={frames} />)}
  <Composition id="Tanitim" component={Tanitim} width={1080} height={1920} fps={30} durationInFrames={tanitim.frames} />
  <Still id="yeni-karakterler" component={Lineup} width={2400} height={1100} />
  <Composition id="CepiShort" component={CepiShort} width={1080} height={1920} fps={30} durationInFrames={cepi.frames} />
  <Composition id="ZuppiShort" component={ZuppiShort} width={1080} height={1920} fps={30} durationInFrames={zuppi.frames} />
  {(['cepi', 'zuppi'] as const).flatMap((who) => [
    <Still key={who} id={`${who}-karakter`} component={Hero} defaultProps={{who}} width={1600} height={2000} />,
    <Still key={who + 's'} id={`${who}-duygular`} component={Sheet} defaultProps={{who}} width={1920} height={1400} />,
  ])}
</>);
