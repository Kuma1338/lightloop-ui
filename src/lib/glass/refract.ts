import { createProgram, type GLProgram } from './gl';

/** A rounded-rect glass body (CSS px, relative to the canvas). */
export interface Lens {
  x: number; // centre
  y: number;
  w: number;
  h: number;
  r: number; // corner radius (w/2 = circle)
}

export interface GlassParams {
  /** edge refraction in px (how far the rim bends the image) */
  refract?: number;
  /** sampling scale around the centre: <1 magnifies, negative flips (ball lens) */
  mag?: number;
  /** chromatic dispersion: 0 none … 1 strong */
  disp?: number;
  /** how much of the glass is milky (0..1) */
  frost?: number;
  /** tint colour (rgb 0..1) and amount */
  tint?: [number, number, number, number];
  /** rim highlight 0..1 */
  rim?: number;
  /** drop shadow alpha */
  shadow?: number;
  /** motion smear in px (x, y), e.g. velocity of a sliding lens */
  smear?: [number, number];
  /** swirl the inside a little (radians) — gives the liquid wobble */
  swirl?: number;
  /** fraction of the half-size used as the bevel (0..1) */
  bevel?: number;
  /** colour behind transparent parts of the source (rgb 0..1) */
  back?: [number, number, number];
}

const FRAG = `
precision highp float;
uniform sampler2D uSrc;
uniform vec2 uRes;
uniform vec4 uLens;   // cx, cy, hw, hh  (device px, y down)
uniform float uRad;
uniform float uRefract, uMag, uDisp, uFrost, uRim, uShadow, uSwirl, uBevel, uDpr;
uniform vec4 uTint;
uniform vec2 uSmear;
uniform vec3 uBack;

float sdBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
vec4 src(vec2 px) {
  vec2 uv = px / uRes;
  uv.y = 1.0 - uv.y;
  return texture2D(uSrc, clamp(uv, vec2(0.0), vec2(1.0)));
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 c = uLens.xy;
  vec2 hb = uLens.zw;
  float r = min(uRad, min(hb.x, hb.y));
  float d = sdBox(p - c, hb, r);
  vec4 base = src(p);
  float aa = 1.0 * uDpr;

  // soft drop shadow outside the glass
  float sh = uShadow * (1.0 - smoothstep(-2.0 * uDpr, 22.0 * uDpr, sdBox(p - c - vec2(0.0, 7.0 * uDpr), hb, r)));
  // premultiplied: a soft dark shadow over the (possibly transparent) content
  vec4 outside = vec4(base.rgb * (1.0 - sh), base.a + sh * (1.0 - base.a));
  if (d > aa) { gl_FragColor = outside; return; }

  float e = 1e-0;
  vec2 grad = vec2(
    sdBox(p - c + vec2(e, 0.0), hb, r) - sdBox(p - c - vec2(e, 0.0), hb, r),
    sdBox(p - c + vec2(0.0, e), hb, r) - sdBox(p - c - vec2(0.0, e), hb, r));
  vec2 n = normalize(grad + 1e-6);
  float bevel = max(1.0, min(hb.x, hb.y) * uBevel);
  float t = clamp(-d / bevel, 0.0, 1.0);          // 0 at the rim → 1 inside
  float bend = pow(1.0 - t, 2.2) * uRefract * uDpr;

  vec2 q = p - c;
  float ang = uSwirl * (1.0 - t);
  q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q;
  vec2 s0 = c + q * uMag;
  vec2 off = -n * bend;
  float k = uDisp;
  vec2 sm = uSmear * uDpr;
  vec4 sr = src(s0 + off * (1.0 + k) + sm * (1.0 + k));
  vec4 sg = src(s0 + off + sm);
  vec4 sb = src(s0 + off * (1.0 - k) + sm * (1.0 - k));
  // composite the refracted samples over the glass backing colour
  vec3 col = vec3(sr.r + uBack.r * (1.0 - sr.a), sg.g + uBack.g * (1.0 - sg.a), sb.b + uBack.b * (1.0 - sb.a));

  // milky glass + tint
  col = mix(col, vec3(1.0), uFrost);
  col = mix(col, uTint.rgb, uTint.a);
  // rim light: bright towards the top-left, darker bottom-right
  float rimBand = 1.0 - smoothstep(0.0, 3.2 * uDpr, -d);
  float lit = clamp(0.5 + 0.5 * dot(-n, normalize(vec2(-0.6, -0.8))), 0.0, 1.0);
  col = mix(col, vec3(1.0), uRim * rimBand * (0.35 + 0.65 * lit));
  float inner = (1.0 - smoothstep(0.0, 10.0 * uDpr, -d)) * (1.0 - lit);
  col *= 1.0 - 0.10 * uRim * inner;

  float cover = 1.0 - smoothstep(-aa, aa, d);
  gl_FragColor = mix(outside, vec4(col, 1.0), cover);
}
`;

/** Renders a source canvas with a glass lens on top into a WebGL canvas. */
export class GlassRenderer {
  private prog: GLProgram | null;
  readonly ok: boolean;
  constructor(private canvas: HTMLCanvasElement) {
    this.prog = createProgram(canvas, FRAG, { texture: true });
    this.ok = !!this.prog;
  }
  render(source: HTMLCanvasElement, lens: Lens, dpr: number, p: GlassParams = {}) {
    const g = this.prog;
    if (!g) return;
    const { gl } = g;
    gl.bindTexture(gl.TEXTURE_2D, g.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.uniform2f(g.uniform('uRes'), this.canvas.width, this.canvas.height);
    gl.uniform4f(g.uniform('uLens'), lens.x * dpr, lens.y * dpr, (lens.w / 2) * dpr, (lens.h / 2) * dpr);
    gl.uniform1f(g.uniform('uRad'), lens.r * dpr);
    gl.uniform1f(g.uniform('uRefract'), p.refract ?? 14);
    gl.uniform1f(g.uniform('uMag'), p.mag ?? 0.9);
    gl.uniform1f(g.uniform('uDisp'), p.disp ?? 0.25);
    gl.uniform1f(g.uniform('uFrost'), p.frost ?? 0);
    gl.uniform4f(g.uniform('uTint'), ...(p.tint ?? [1, 1, 1, 0]));
    gl.uniform1f(g.uniform('uRim'), p.rim ?? 0.6);
    gl.uniform1f(g.uniform('uShadow'), p.shadow ?? 0.15);
    gl.uniform2f(g.uniform('uSmear'), ...(p.smear ?? [0, 0]));
    gl.uniform1f(g.uniform('uSwirl'), p.swirl ?? 0);
    gl.uniform1f(g.uniform('uBevel'), p.bevel ?? 0.6);
    gl.uniform3f(g.uniform('uBack'), ...(p.back ?? [1, 1, 1]));
    gl.uniform1f(g.uniform('uDpr'), dpr);
    g.draw();
  }
  dispose() {
    this.prog?.dispose();
  }
}
