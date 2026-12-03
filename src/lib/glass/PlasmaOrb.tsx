import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useStageClock, useStageFrame } from '../LightStage';
import { cx } from '../core/cx';
import { createProgram, fitCanvas, type GLProgram } from './gl';
import { Icon, type IconName } from './scene';

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uDpr, uEnergy;
uniform vec3 uHue;

float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * noise(p); p = p * 2.07 + 3.1; a *= 0.5; } return s; }

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / (0.5 * min(uRes.x, uRes.y));
  float R = 0.625;              // sphere radius in canvas units (canvas = 1.6 × sphere)
  float r = length(uv) / R;
  float t = uTime;
  // tight outer glow that reaches zero before the canvas edge
  float halo = max(0.0, 1.0 - (r - 1.0) / 0.55);
  float glow = r > 1.0 ? pow(halo, 4.0) * 0.45 : 0.0;
  if (r > 1.0) { gl_FragColor = vec4(uHue * glow, glow); return; }

  vec3 n = vec3(uv / R, sqrt(max(0.0, 1.0 - r * r)));
  float ang = atan(n.y, n.x);
  // plasma filaments: thin streaks from the core towards the glass, wandering with time
  float fil = 0.0;
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float a = ang * (2.0 + fk) + 1.1 * fbm(vec3(n.xy * 1.4, t * (0.35 + 0.1 * fk) + fk * 7.0)) * 6.2832;
    float line = abs(sin(a));
    fil += pow(1.0 - line, 5.0 + 3.0 * fk) * (0.8 - 0.2 * fk);
  }
  fil *= smoothstep(0.05, 0.35, r) * (0.55 + 0.45 * smoothstep(1.0, 0.6, r));
  // swirling cloudy body
  float a2 = t * 0.4;
  vec3 q = vec3(mat2(cos(a2), -sin(a2), sin(a2), cos(a2)) * n.xy, n.z) * 2.4;
  float cloud = fbm(q + fbm(q + t * 0.25) * 1.6);
  vec3 deep = vec3(0.17, 0.27, 0.48);
  vec3 body = mix(deep, vec3(0.36, 0.55, 0.88), smoothstep(0.3, 0.85, cloud));
  vec3 col = body * (0.7 + 0.3 * n.z);
  col += vec3(0.45, 0.85, 1.0) * fil * (0.55 + 0.35 * uEnergy);
  col += vec3(0.75, 0.9, 1.0) * exp(-r * r * 30.0) * 0.5;          // core
  // glass: fresnel rim + specular
  float fres = pow(1.0 - n.z, 2.2);
  col += vec3(0.55, 0.8, 1.0) * fres * 1.3;
  vec3 L = normalize(vec3(-0.5, 0.6, 0.65));
  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 30.0);
  col += vec3(1.0) * spec * 0.55;
  col = min(col, vec3(1.0));
  float edge = 1.0 - smoothstep(0.985, 1.0, r);
  float a = mix(glow, 1.0, edge);
  gl_FragColor = vec4(col * edge + uHue * glow * (1.0 - edge), a);
  gl_FragColor.rgb = max(gl_FragColor.rgb, vec3(0.55, 0.8, 1.0) * a * (1.0 - edge) * 0.9);
}
`;

export interface PlasmaOrbProps {
  size?: number;
  /** RGB 0..1 of the glow. Default electric blue. */
  hue?: [number, number, number];
  /** 0..1 — brighter filaments (e.g. while hovered or busy). */
  energy?: number;
  className?: string;
  style?: CSSProperties;
}

/** A glass sphere with swirling plasma inside (WebGL; CSS fallback). */
export function PlasmaOrb({ size = 96, hue = [0.22, 0.52, 1.0], energy = 0.5, className, style }: PlasmaOrbProps) {
  const clock = useStageClock();
  const ref = useRef<HTMLCanvasElement>(null);
  const prog = useRef<GLProgram | null | undefined>(undefined);
  useEffect(() => () => prog.current?.dispose(), []);
  const pad = 1.6; // canvas is larger than the sphere for the glow
  useStageFrame(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = fitCanvas(c, size * pad, size * pad);
    if (prog.current === undefined) prog.current = createProgram(c, FRAG);
    const g = prog.current;
    if (!g) return;
    g.gl.uniform2f(g.uniform('uRes'), c.width, c.height);
    g.gl.uniform1f(g.uniform('uTime'), clock());
    g.gl.uniform1f(g.uniform('uDpr'), dpr);
    g.gl.uniform1f(g.uniform('uEnergy'), energy);
    g.gl.uniform3f(g.uniform('uHue'), ...hue);
    g.gl.blendFunc(g.gl.ONE, g.gl.ONE_MINUS_SRC_ALPHA);
    g.draw();
  });
  return (
    <span className={cx('lg-orb', className)} style={{ width: size, height: size, ...style }} aria-hidden>
      <canvas ref={ref} style={{ width: size * pad, height: size * pad, margin: (-size * (pad - 1)) / 2 }} />
    </span>
  );
}

export interface OrbNavItem {
  id: string;
  label: string;
  icon?: IconName;
}

export interface OrbNavProps {
  items?: OrbNavItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  onOrb?: () => void;
  orbLabel?: string;
  /** Overall scale: 1 = 91 px tall. */
  scale?: number;
  trailing?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export const DEFAULT_ORB_NAV: OrbNavItem[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'measure', label: 'Measure Advanced', icon: 'measure' },
];

/** Dark navigation bar led by a glowing plasma orb. */
export function OrbNav({ items = DEFAULT_ORB_NAV, value, defaultValue, onValueChange, onOrb, orbLabel = 'Assistant', scale = 1, trailing, className, style }: OrbNavProps) {
  return (
    <nav className={cx('lg-orbnav', className)} style={{ ['--s' as string]: scale, ...style } as CSSProperties} aria-label="Main">
      <button type="button" className="lg-orbnav__orb" aria-label={orbLabel} onClick={onOrb}>
        <PlasmaOrb size={47 * scale} />
      </button>
      {items.map((it) => {
        const active = (value ?? defaultValue) === it.id;
        return (
          <button key={it.id} type="button" className="lg-orbnav__item" aria-current={active ? 'page' : undefined} onClick={() => onValueChange?.(it.id)}>
            {it.icon && <Icon name={it.icon} size={21 * scale} stroke={1.6} />}
            <span>{it.label}</span>
          </button>
        );
      })}
      {trailing}
    </nav>
  );
}
