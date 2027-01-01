// The film is one fragment shader. Four plates, each a real Song work, are
// painted in by ink, drift under mist, and hand over to the next with a wet edge.
//   0–13 s  Finches and Bamboo grows out of a single drop
//  12–24 s  Old Trees, unrolled from right to left
//  23–34 s  Cloudy Mountains, ink first, then its colour
//  33–44 s  A Jian bowl from above, filling with whisked white tea
export const FILM_LENGTH = 44

export const vertex = /* glsl */ `#version 300 es
in vec2 position; in vec2 uv; out vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`

export const fragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform float uTime, uClock, uAspect, uLift; // uLift raises the bowl clear of the hero text
uniform vec3 uPointer;            // xy, strength
uniform sampler2D uFinches, uTrees, uMountains, uBowl;
uniform vec4 uRatios;             // width / height of each texture

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<4;i++){ v += a*noise(p); p = mat2(1.6,1.2,-1.2,1.6)*p; a *= 0.5; } return v; }
mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c,-s,s,c); }
float luma(vec3 c){ return dot(c, vec3(.299,.587,.114)); }

// cover-fit a texture; pan is -1..1 across whatever is cropped
vec2 cover(vec2 uv, float ratio, float zoom, vec2 pan){
  float z = max(1.0, uAspect/ratio) * zoom;
  vec2 span = vec2(uAspect/ratio, 1.0) / z;
  return 0.5 + (uv - 0.5)*span + pan*0.5*(1.0 - span);
}

// one tumbling tea leaf; returns coverage and the vein
vec2 leaf(vec2 p, float a, float turn, float size){
  p = rot(a)*p/size; float s = p.y + 0.5;
  if(s < 0.0 || s > 1.0) return vec2(0.0);
  float flat_ = mix(0.18, 1.0, abs(cos(turn)));
  p.x += 0.16*sin(s*3.1416)*sin(turn*0.7);
  float w = 0.19*pow(sin(3.1416*pow(s,0.8)), 0.9)*flat_;
  float d = abs(p.x) - w;
  return vec2(smoothstep(0.012, -0.012, d), smoothstep(0.014, 0.0, abs(p.x))*step(d,0.0));
}

void main(){
  vec2 uv = vUv; vec2 p = (uv - 0.5)*vec2(uAspect, 1.0);
  float t = uTime, c = uClock;
  vec2 ptr = (uPointer.xy - 0.5)*vec2(uAspect, 1.0);
  float near = exp(-dot(p-ptr, p-ptr)*9.0)*uPointer.z;
  float n  = fbm(p*2.6 + 3.0);
  float nf = fbm(p*9.0);
  // silk breathes a little, more under the pointer
  vec2 sway = vec2(noise(p*2.0 + c*0.12), noise(p*2.0 - c*0.1 + 7.0)) - 0.5;
  vec2 wuv = uv + sway*(0.006 + 0.014*near);
  vec3 col;

  // ---- 1. one drop becomes the emperor's finches
  {
    vec2 drop = vec2(0.06*uAspect, 0.06);
    float d = length(p - drop);
    float r = max(0.0, t - 1.1);
    float ring = 0.0;
    for(int i=0;i<3;i++){ float q = (r - float(i)*0.35)*0.42; ring += sin((d-q)*70.0)*exp(-abs(d-q)*26.0)*exp(-q*3.5)*step(0.0, q); }
    vec2 u = cover(wuv, uRatios.x, 1.17 - 0.003*t, vec2(0.95 - t*0.1, -0.9)) + ring*0.006;
    vec3 tex = texture(uFinches, u).rgb;
    vec3 ground = texture(uFinches, u, 6.5).rgb;
    float front = pow(r, 0.85)*0.36 - d + (n - 0.5)*0.75 + (nf-0.5)*0.16;
    float dark = smoothstep(0.72, 0.3, luma(tex));
    float m = smoothstep(0.0, 0.34, front + dark*0.1);
    col = mix(ground, tex, m);
    float wet = smoothstep(0.0, 0.05, front)*smoothstep(0.3, 0.06, front);
    col *= 1.0 - wet*0.3*smoothstep(9.0, 2.0, t)*smoothstep(0.0,0.4,r);
    // the drop itself: falls, then blooms
    float fall = smoothstep(0.3, 1.1, t);
    vec2 dp = p - drop - vec2(0.0, (1.0-fall*fall)*0.75);
    dp.y *= mix(0.62, 1.0, smoothstep(1.0,1.1,t)); dp.x *= 1.0 + max(0.0, dp.y)*18.0*step(t,1.1);
    float blob = smoothstep(0.017, 0.012, length(dp))*step(t, 1.12)*step(0.05,t);
    float bloom = smoothstep(0.0, 0.04, r*0.085 - d + (nf-0.5)*0.06 + (n-0.5)*0.03)*exp(-r*0.95)*step(0.0001, r);
    col = mix(col, vec3(0.07,0.045,0.04), max(blob, bloom*0.85));
    col += ring*0.05;
  }

  // ---- 2. the scroll unrolls: old trees
  float e2 = (t - 12.0)/2.6;
  if(e2 > 0.0 && t < 27.0){
    float s = t - 12.0;
    vec2 u = cover(wuv, uRatios.y, 1.34, vec2(0.95 - s*0.125, -0.16 + s*0.018));
    vec3 tex = texture(uTrees, u).rgb; 
    float front = e2*1.7 - (1.0-uv.x) - 0.25 + (n-0.5)*0.5 + (nf-0.5)*0.1;
    float m = smoothstep(0.0, 0.16, front);
    col = mix(col, tex, m);
    col *= 1.0 - 0.45*smoothstep(0.0,0.05,front)*smoothstep(0.2,0.05,front);
  }

  // ---- mist over the two landscapes
  if(t < 27.0){
    float mist = fbm(vec2(p.x*1.2 - c*0.05, p.y*2.6 + c*0.012) + n*0.7);
    mist = smoothstep(0.36, 0.78, mist)*smoothstep(0.75, -0.35, p.y + 0.1*sin(c*0.1));
    vec3 mc = mix(vec3(0.87,0.75,0.55), vec3(0.85,0.73,0.54), smoothstep(12.0, 15.0, t));
    col = mix(col, mc, mist*mix(0.16, 0.6, smoothstep(12.0, 15.0, t))*(1.0-near*0.95));
  }

  // ---- 3. the mountains: ink, then colour
  float e3 = (t - 23.4)/2.4;
  if(e3 > 0.0 && t < 37.0){
    float s = t - 23.4;
    vec2 u = cover(wuv, uRatios.z, 1.62 - s*0.035, vec2(0.34 - s*0.085, 0.16 - s*0.02));
    vec3 tex = texture(uMountains, u).rgb;
    vec3 ink = luma(tex)*vec3(1.16,1.0,0.79);
    float bleed = smoothstep(0.0, 0.4, (s-2.0)*0.34 - length(p - vec2(0.1*uAspect, 0.0)) + (n-0.5)*0.9);
    tex = mix(ink, tex, max(bleed, near));
    float front = e3*1.7 - (1.0-uv.x) - 0.25 + (n-0.5)*0.5 + (nf-0.5)*0.1;
    col = mix(col, tex, smoothstep(0.0, 0.16, front));
    col *= 1.0 - 0.4*smoothstep(0.0,0.05,front)*smoothstep(0.2,0.05,front);
  }

  // ---- 4. the bowl, filling with whisked tea
  float e4 = smoothstep(0.0, 0.5, (t - 33.6)*0.3 + (n-0.5)*0.7 - 0.15);
  if(t > 33.0){
    float s = t - 33.6;
    vec2 b = (p - vec2(0.0, uLift))/ (uAspect < 1.0 ? uAspect*1.35 : 1.28 - s*0.012);
    b += sway*0.004;
    vec2 u = vec2(b.x/uRatios.w, b.y) + vec2(0.51, 0.515);
    vec3 tex = texture(uBowl, clamp(u, 0.002, 0.998)).rgb;
    float bg = smoothstep(0.3, 0.55, luma(tex));
    vec2 ob = (u - vec2(0.51,0.515))*vec2(uRatios.w,1.0);
    float glow = exp(-dot(ob,ob)*2.6);
    tex = mix(tex*1.35, vec3(0.215,0.172,0.108)*(0.5 + 1.1*glow)*(0.35+0.75*luma(tex)), bg);
    // tea surface, in units of bowl height
    float fill = smoothstep(1.0, 6.2, s);
    vec2 centre = mix(vec2(-0.004,-0.16), vec2(-0.002,-0.012), fill);
    vec2 q = (ob - centre)/vec2(mix(0.02,0.322,fill), mix(0.016,0.29,fill));
    float d = length(q); float a = atan(q.y, q.x);
    float swirl = fbm(vec2(a*1.2 + d*3.4 - c*0.7*(1.0-d*0.5), d*3.2 - c*0.1)*1.5) + 0.0;
    float seam = smoothstep(3.1416, 2.6, abs(a)); swirl = mix(0.45, swirl, seam);
    float rip = 0.0;
    for(int i=0;i<2;i++){ float k = mod(s*0.55 + float(i)*0.5, 1.0); rip += sin((d-k)*34.0)*exp(-abs(d-k)*13.0)*(1.0-k); }
    vec3 foam = mix(vec3(0.72,0.66,0.48), vec3(0.96,0.93,0.84), smoothstep(0.2, 0.66, swirl + rip*0.12));
    foam *= 0.72 + 0.34*smoothstep(1.05, 0.2, d) + rip*0.05;
    foam += 0.07*smoothstep(0.35,0.0,length(q-vec2(-0.35,0.4)));
    float surf = smoothstep(1.0, 0.975, d + (nf-0.5)*0.03)*smoothstep(0.9,1.3,s);
    tex = mix(tex, foam, surf);
    // steam
    float st = fbm(vec2(p.x*3.0 + 0.5*sin(p.y*3.0+c*0.5), p.y*1.5 - c*0.32));
    tex += vec3(0.86,0.78,0.68)*smoothstep(0.5,0.95,st)*exp(-p.x*p.x*6.0)*smoothstep(-0.25,0.35,p.y)*0.45*fill;
    col = mix(col, tex, e4);
  }

  // ---- drifting leaves, through the landscapes and into the bowl
  for(int i=0;i<4;i++){
    float f = float(i); float life = 9.5; float k = (t - 4.0 - f*2.3)/life;
    if(k > 0.0 && k < 3.0){
      float cyc = floor(k); k = fract(k);
      float x = (hash(vec2(f, cyc)) - 0.25)*uAspect*0.8 - k*0.5 + 0.1*sin(k*9.0+f);
      float y = 0.68 - k*1.4 + 0.045*sin(k*14.0 + f*2.0);
      float size = 0.055 + 0.045*hash(vec2(f*3.1, cyc+2.0));
      vec2 l = leaf(p - vec2(x,y), 1.2*sin(k*8.0+f) + f, k*11.0+f*1.7, size);
      vec3 lc = mix(vec3(0.07,0.17,0.13), vec3(0.18,0.36,0.27), hash(vec2(f,9.0))) + l.y*0.16;
      col = mix(col, lc, l.x*0.92*(1.0-e4));
    }
  }

  // dissolve the last plate back to bare paper, so the loop closes
  vec3 paper = texture(uFinches, vec2(0.5), 7.0).rgb;
  col = mix(col, paper, smoothstep(0.0,0.35,(t-42.4)*0.62 - 0.3 + (n-0.5)*0.9));

  // silk weave and a soft edge
  vec2 px = gl_FragCoord.xy;
  col *= 0.975 + 0.05*hash(floor(px*0.5)) ;
  col *= 1.0 - 0.1*smoothstep(0.35, 1.05, length((uv-0.5)*vec2(1.1,1.2)));
  outColor = vec4(col, 1.0);
}`
