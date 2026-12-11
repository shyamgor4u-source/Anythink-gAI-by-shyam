export const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const frag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform vec4 uRip[16];
uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uHasA;
uniform float uHasB;
uniform vec2 uFocusA;
uniform vec2 uFocusB;
uniform float uAmtA;
uniform float uAmtB;
uniform vec3 uColA;
uniform vec3 uColB;
uniform float uMoodA;
uniform float uMoodB;
uniform float uWipe;
uniform vec2 uWipeC;
uniform vec3 uTint;
uniform float uTintAmt;
uniform float uBoost;
uniform float uWave;
uniform float uDrain;
uniform float uFlash;
uniform float uIntro;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

// Cursor / click ripples: returns xy = displacement, z = crest brightness
vec3 ripples(vec2 uv, float aspect) {
  vec2 disp = vec2(0.0); float crest = 0.0;
  for (int i = 0; i < 16; i++) {
    vec4 r = uRip[i];
    if (r.w <= 0.0) continue;
    float age = uTime - r.z;
    if (age < 0.0 || age > 3.0) continue;
    vec2 d = (uv - r.xy) * vec2(aspect, 1.0);
    float dist = length(d);
    float front = age * 0.32;
    float env = exp(-age * 1.9) * exp(-abs(dist - front) * 14.0) * r.w;
    float w = sin(dist * 70.0 - age * 14.0) * env;
    disp += normalize(d + 1e-5) * w * 0.012;
    crest += max(w, 0.0) * 0.3;
  }
  return vec3(disp, crest);
}

uniform float uFocusMA;
uniform float uFocusMB;
vec2 coverUv(vec2 uv, vec2 focus, float aspect, float fm, out float alpha) {
  float ia = 16.0 / 9.0;
  alpha = 1.0;
  if (aspect < 0.9) {
    float K = 0.56; float TOP = 0.07;
    float iwFrac = K * ia / aspect;
    if (iwFrac >= 1.0) {
      float v = (uv.y - (1.0 - TOP - K)) / K;
      float sx = 1.0 / iwFrac;
      alpha = smoothstep(0.0, 0.3, v) * (1.0 - smoothstep(0.94, 1.02, v));
      return vec2((1.0 - sx) * fm + uv.x * sx, v);
    }
  }
  vec2 s = vec2(min(aspect / ia, 1.0), min(ia / aspect, 1.0));
  vec2 off = (1.0 - s) * vec2(focus.x, 1.0 - focus.y);
  return off + uv * s;
}

// The procedural liquid world: sky, god rays, horizon and a mirror ocean.
vec3 world(vec2 uv, vec3 light, float mood, float aspect, vec3 rip) {
  float t = uTime;
  float horizon = 0.36;
  vec2 lp = vec2(0.66, 1.15);
  vec3 col = vec3(0.027, 0.023, 0.02);
  // sky glow from the light source
  float dl = length((uv - lp) * vec2(aspect * 0.7, 1.0));
  col += light * 0.22 * exp(-dl * 2.2) * (0.85 + uBoost * 0.8);
  // god rays
  vec2 rd = uv - lp;
  float ang = atan(rd.x, rd.y);
  float rays = pow(noise(vec2(ang * 9.0, t * 0.08)), 2.6) * 0.8 + pow(noise(vec2(ang * 23.0 + 3.0, t * 0.05)), 4.0) * 0.6;
  rays *= (1.0 - smoothstep(0.15, 1.35, length(rd))) * smoothstep(horizon - 0.05, horizon + 0.25, uv.y);
  col += light * rays * 0.16 * (0.75 + 0.25 * sin(t * 0.6)) * (1.0 + uBoost);
  // gold horizon (stronger in the gold mood)
  float hz = exp(-abs(uv.y - horizon) * (mood > 2.5 ? 18.0 : 40.0));
  col += light * hz * (mood > 2.5 ? 0.55 : 0.12) * (1.0 + uBoost * 1.5);

  if (uv.y < horizon) {
    float depth = horizon - uv.y;
    float z = 0.06 / (depth + 0.012);
    vec2 pp = vec2((uv.x - 0.5) * aspect * z, z);
    float sw = uWave * sin(pp.x * 3.0 - t * 2.4) * 0.5 * exp(-z * 0.15);
    vec2 q = pp * vec2(1.6, 1.0) + vec2(0.0, t * 0.18);
    float h = fbm(q + rip.xy * 30.0) + sw;
    float hx = fbm(q + vec2(0.05, 0.0)) - fbm(q - vec2(0.05, 0.0));
    float hy = fbm(q + vec2(0.0, 0.05)) - fbm(q - vec2(0.0, 0.05));
    vec3 n = normalize(vec3(-hx * 2.2, 1.0, -hy * 2.2 - sw));
    // reflected sky
    float refl = exp(-abs(uv.x + n.x * 0.4 - lp.x) * 3.0);
    float spec = pow(max(dot(n, normalize(vec3((lp.x - uv.x) * 0.8, 1.0, 0.6))), 0.0), 60.0);
    float glints = smoothstep(0.62, 0.95, h + n.x * 0.3) * exp(-abs(uv.x - lp.x + n.x * 0.2) * 2.0);
    vec3 water = vec3(0.012, 0.011, 0.01);
    water += light * (refl * 0.10 + spec * 0.9 + glints * 0.55) * smoothstep(0.0, 0.25, 1.0 / z + 0.02);
    water += light * rip.z * 0.9;
    // cyan sound wave line
    water += light * uWave * 0.5 * exp(-abs(sin(pp.x * 3.0 - t * 2.4) * 0.5 - (pp.y - 3.0) * 0.08) * 6.0) * exp(-z * 0.2);
    float fade = smoothstep(0.0, 0.02, depth);
    col = mix(col, water, fade);
  }
  return col;
}

vec3 scene(vec2 uv, sampler2D tex, float has, vec2 focus, float fm, float amt, vec3 light, float mood, float aspect, vec3 rip, vec2 par) {
  vec3 w = world(uv + par * 0.5, light, mood, aspect, rip);
  if (has > 0.5) {
    float ia2;
    vec2 cu = coverUv(uv + par, focus, aspect, fm, ia2);
    // living liquid: noise-driven flow, stronger in the lower (liquid) part of each key frame
    float lower = (1.0 - smoothstep(0.0, 0.45, cu.y));
    vec2 flow = vec2(fbm(cu * 6.0 + uTime * 0.12), fbm(cu * 6.0 - uTime * 0.1 + 4.0)) - 0.5;
    vec2 d = flow * (0.0025 + lower * 0.012) + rip.xy * (0.6 + lower);
    vec3 img = texture2D(tex, cu + d).rgb;
    // grade: lift the mood colour into highlights
    float lum = dot(img, vec3(0.299, 0.587, 0.114));
    vec3 graded = mix(img, lum * light * 1.9, mood > 0.5 && mood < 2.5 ? 0.35 : 0.08);
    graded += light * rip.z * 0.6;
    vec3 img2 = clamp(cu, 0.0, 1.0) == cu ? graded : vec3(0.0);
    w = mix(w, img2 + w * 0.35, amt * ia2);
  }
  return w;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  vec3 rip = ripples(uv, aspect);
  vec2 par = (uMouse - 0.5) * vec2(-0.012, -0.008);

  vec3 colB = scene(uv, uTexB, uHasB, uFocusB, uFocusMB, uAmtB, uColB, uMoodB, aspect, rip, par);
  vec3 col = colB;
  if (uWipe < 0.999) {
    vec3 colA = scene(uv, uTexA, uHasA, uFocusA, uFocusMA, uAmtA, uColA, uMoodA, aspect, rip, par);
    vec2 d = (uv - uWipeC) * vec2(aspect, 1.0);
    float dist = length(d);
    float edgeN = fbm(vec2(atan(d.y, d.x) * 3.0, uTime * 0.6)) * 0.18;
    float r = uWipe * (aspect + 1.4);
    float m = smoothstep(r - 0.02, r + 0.06, dist + edgeN);
    col = mix(colB, colA, m);
    float rim = exp(-abs(dist + edgeN - r) * 40.0) * (1.0 - uWipe);
    col += uColB * rim * 0.9;
  }

  // floor tint (F02 hover) + drain
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(lum), uDrain * 0.6);
  col += uTint * uTintAmt * (0.08 + 0.3 * (1.0 - smoothstep(0.0, 0.42, uv.y))) * (0.4 + lum * 3.0);

  // text-side shade for legibility (left third on landscape, bottom on portrait)
  if (aspect > 1.0) col *= mix(0.5, 1.0, smoothstep(0.05, 0.5, uv.x));
  else col *= mix(0.45, 1.0, smoothstep(0.05, 0.55, uv.y));

  // vignette, intro fade, flash, grain
  vec2 vc = uv - 0.5;
  col *= 1.0 - dot(vc, vc) * (0.9 + 0.1 * sin(uTime * 0.4));
  col *= uIntro;
  col += uColB * uFlash * 0.25;
  float g = hash(uv * uRes + fract(uTime * 37.0) * 100.0) - 0.5;
  col += g * 0.045;
  col = pow(max(col, 0.0), vec3(0.95));
  gl_FragColor = vec4(col, 1.0);
}
`;
