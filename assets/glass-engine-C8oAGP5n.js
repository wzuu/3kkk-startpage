function Ye(p,a,{omega:S,zeta:G},ne){const $=p.x-a;if(G>.9995){const ee=p.v+S*$,we=Math.exp(-S*ne);p.x=a+($+ee*ne)*we,p.v=(p.v-S*ee*ne)*we}else{const ee=S*Math.sqrt(1-G*G),we=(p.v+G*S*$)/ee,Q=Math.exp(-G*S*ne),Pe=Math.cos(ee*ne),Se=Math.sin(ee*ne),Ve=($*Pe+we*Se)*Q;p.x=a+Ve,p.v=Q*ee*(we*Pe-$*Se)-G*S*Ve}const Te=Math.max(1,Math.abs(a)),be=Math.abs(p.x-a)<5e-4*Te&&Math.abs(p.v)<.005*Te;return be&&(p.x=a,p.v=0),!be}const $e={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},y={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1,fade:600},Nt={...$e,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},ao={hold:.05,riseSpeed:90,fadeSpeed:11,spreadSpeed:10};({...$e});({...Nt});const he={strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},co={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},D={smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},Me={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function oo(p){return Math.min(Math.max(Me.reach*p,Me.reachMin),Math.max(Me.reachMin,Me.reachMax))}const ho={wait:.117,lead:.05,stagger:.02,from:.5,seed:.35,grown:.55,grownStep:.05,overshoot:.06,softness:.26},Pt=new WeakSet;let so="default";const va=new Set;function fo(p){return va.add(p),()=>{va.delete(p)}}const mo=p=>p??so,go=`[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;function ya(p,a,S=.55){return a>0?Math.sign(p)*a*(1-1/(Math.abs(p)*S/a+1)):0}const je=(p,a,S)=>p+(a-p)*S,v=(p,a=0,S=1)=>Math.max(a,Math.min(S,p)),mt=(p,a,S)=>{const G=v((S-p)/(a-p));return G*G*(3-2*G)},po=(p,a,S)=>[je(p[0],a[0],S),je(p[1],a[1],S),je(p[2],a[2],S)],xo=p=>`rgb(${Math.round(p[0]*255)} ${Math.round(p[1]*255)} ${Math.round(p[2]*255)})`,ro=p=>!!p&&p!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(p)&&!/\/\s*0\)$/.test(p);function bo(p){for(let a=p;a;a=a.parentElement){const S=getComputedStyle(a).backgroundColor;if(ro(S))return S}return getComputedStyle(document.documentElement).colorScheme.includes("dark")?"black":"white"}const no=120,Ma=["uDrops[0]","uDrops[1]","uDrops[2]","uDrops[3]"],io=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,lo=`#version 300 es
precision highp float;
uniform sampler2D uWas, uNext;
uniform vec4 uMix;
out vec4 o;
void main() {
  vec2 st = gl_FragCoord.xy / vec2(textureSize(uNext, 0)) + uMix.xy;
  o = mix(textureLod(uWas, st, 0.0), texelFetch(uNext, ivec2(gl_FragCoord.xy), 0), uMix.z);
}
`,Ta=`#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir, uRoom;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
#ifdef FACE
uniform vec4 uTab;
uniform vec4 uFace, uFaceBend, uFaceLight, uFaceCast;
// How much its light leans to the pointer's side; under 0, the light is the kit's own.
uniform float uFaceAim;
// How much of the glass is the face (under 1: laid over the lens's own), how far its frost gathers,
// and how far past the body it fades out over a blob.
uniform vec3 uFaceMore;
// Coloured glass: its colour and how much of it. How far the rim parts the colours; 1 = corners that ease into the edges.
uniform vec4 uFaceTint;
uniform vec2 uFaceMade;
// The frame of a Card on another glass (GlassLens.frame): its light, its dark line; how much of it the body takes; 1 = there is one.
uniform vec4 uFrame;
uniform vec2 uFrameOn;
#endif
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, × this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (× its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
#ifdef FACE
// The lifted lens of a tab bar (GlassTabBar): the optics of github.com/unzoid/liquid-glass (MIT,
// notice in glass-tab-bar-motion.ts), its numbers as they stand, in CSS px. Two rays per point:
// the bar and the page behind it pass round the lens, not magnified, pushed out past the rim
// they were near (so the bar's own edge bends in towards the middle), while the labels on the
// front layer are magnified and curl in at the rim.
// uTab: how far the lens is up, its size with it, the magnification, 1 = dark glass.
float tabProfile(float within, float band) {
  float t = clamp(within / max(band, 1e-4), 0.0, 1.0);
  return 1.0 - sqrt(t * (2.0 - t));
}
float faceCover(float d, float px) {
  return 1.0 - smoothstep(-0.8 * px, 0.8 * px, d);
}
// A thin line that fades out from the edge towards positive d.
float faceLine(float d, float width, float px) {
  float line = 7.0 * (faceCover(d - width * 0.173, px) + faceCover(d - width * 0.827, px)) + 16.0 * faceCover(d - width * 0.5, px);
  return max(line / 30.0 - faceCover(d, px), 0.0);
}
// A gaussian edge: 0 far below x, 1 far above it.
float faceEdge(float x) {
  float a = abs(x) * 0.70710678;
  float t = 1.0 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)));
  float t2 = t * t;
  return 0.5 * (1.0 + sign(x) * (1.0 - 1.0 / (t2 * t2)));
}
float faceLuma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
// The light on a frosted face, from straight above: a faint shade inside the lit edge and along
// the flanks, a sheen just inside the top and the bottom, and a thin line of light on the rim.
vec3 faceFinish(vec3 seen, vec2 n, float d, float px, vec2 light, float follow) {
  // (Below 0: the kit's own light is laid on it instead, in main.)
  if (d <= -18.0 || follow < 0.0) return seen;
  float depth = max(-d, 0.0);
  // (follow: how much of it comes from the pointer's side, on the glass that asks for it.)
  vec2 from = normalize(mix(vec2(0.0, -1.0), uLightDir, follow) + vec2(1e-4, 0.0));
  float facing = follow > 0.0 ? dot(n, from) : -n.y;
  float flank = 1.0 - abs(facing);
  float bump = depth < 7.0 ? smoothstep(0.0, 7.0, depth) : 1.0 - smoothstep(7.0, 18.0, depth);
  seen *= 1.0 - 0.019 * (max(facing, 0.0) * bump + flank * (1.0 - smoothstep(5.0, 17.0, depth)));
  float shine = abs(facing * facing * facing);
  // The side the pointer is on is the lit one, the far side only answers it.
  shine *= mix(1.0, facing > 0.0 ? 2.8 : 0.6, follow);
  seen += (1.0 - seen) * light.y * shine * max(1.0 - depth / 6.0, 0.0);
  return min(seen + light.x * shine * faceLine(-d, 1.02, px) / max(faceCover(d, px), 1e-4), vec3(1.0));
}
// The dark line just outside the rim, over what lies there: darkest on the flanks.
float faceHairline(vec3 page, vec2 n, float d, float px, vec2 dark) {
  return faceLine(d, 0.85, px) * min(dark.x * mix(dark.y, 1.0, 1.0 - abs(n.y)) / max(faceLuma(page), 0.35), 0.9);
}
// A capsule: the way out at a point, and how far out it is.
vec3 tabField(vec2 p, vec2 h) {
  float r = min(h.x, h.y);
  vec2 v = p - clamp(p, r - h, h - r);
  float l = length(v);
  return vec3(l > 1e-4 ? v / l : vec2(0.0, -1.0), l - r);
}
vec2 tabUv(vec2 p) {
  return toUv(uCenter + vec2(uBodyX, 0.0) + p * uCssPx * uFaceCast.w);
}
vec3 tabSeen(vec2 p, vec2 h) {
  vec3 f = tabField(p, h);
  if (f.z >= 0.0) return backdrop(tabUv(p), 0.0);
  float within = -f.z;
  float size = 2.0 * min(h.x, h.y);
  float inner = min(60.0, 0.15 * size) * uTab.x * tabProfile(within, min(0.1 * size, 20.0) * uTab.x);
  float below = 9.0 * uTab.y * tabProfile(within + inner, 36.0);
  vec3 ground = backdrop(tabUv(p + f.xy * (below * uTab.x - inner)), 0.0);
  float material = 0.2 * size * uTab.x * tabProfile(within, 0.16 * size);
  float content = 17.5 * uTab.x * tabProfile(within + material, 11.2);
  vec4 label = textureLod(uFront, tabUv((p - f.xy * (material + content)) / max(uTab.z, 1e-3)), 0.0);
  // (On dark glass the ink takes some of the light behind it.)
  label.rgb = min(label.rgb + label.a * uTab.w * 0.62 * max(ground - 0.06, 0.0), vec3(label.a));
  return label.rgb + ground * (1.0 - label.a);
}
// What the lens shows at a point. (Its light, rim and shadow are the kit's own, or tabFace's.)
vec3 tabLens(vec2 p) {
  vec2 h = uHalf / (uCssPx * uFaceCast.w);
  float px = uDevicePx / (uCssPx * uFaceCast.w);
  vec3 f = tabField(p, h);
  vec2 n = f.xy;
  float depth = max(-f.z, 0.0);
  vec3 seen = tabSeen(p, h);
  // The colours part along the rim: seven images, each in its share of the spectrum.
  if (depth < 14.0) {
    vec2 way = mat2(-0.258819, 0.965926, 0.965926, 0.258819) * n * (2.0 * min(h.x, h.y) * uTab.x / 57.0);
    vec3 w1 = tabSeen(p + way, h);
    vec3 c1 = tabSeen(p - way, h);
    vec3 w2 = tabSeen(p + 2.0 * way, h);
    vec3 c2 = tabSeen(p - 2.0 * way, h);
    vec3 w3 = tabSeen(p + 3.0 * way, h);
    vec3 c3 = tabSeen(p - 3.0 * way, h);
    vec3 parted = vec3(
      (w1.r + 2.0 * w2.r + 3.0 * w3.r) / 6.0,
      (3.0 * seen.g + 2.0 * (w1.g + c1.g) + w2.g + c2.g) / 9.0,
      (c1.b + 2.0 * c2.b + 3.0 * c3.b) / 6.0);
    seen = mix(seen, parted, (1.0 - depth / 14.0) * smoothstep(0.0, px, depth) * uTab.x);
  }
  return seen;
}
// The lens over a bar with a frosted face: its light goes with the bar's. Outside it, a soft ring
// of shadow just past its lower edge, and a hairline round it.
vec4 tabFace(vec2 p) {
  vec2 h = uHalf / uCssPx;
  float px = uDevicePx / uCssPx;
  vec3 f = tabField(p, h);
  vec2 n = f.xy;
  float d = f.z;
  float cover = faceCover(d, px);
  float dark = 0.0;
  if (cover < 1.0) {
    float sigma = mix(1.0, 3.0, uTab.x);
    float drop = tabField(p - vec2(0.0, 8.0), h).z;
    dark = 0.1 * uTab.x * (faceEdge((drop + 4.0) / sigma) - faceEdge(drop / sigma));
    dark += min((1.45 + 0.6 * abs(n.y)) * faceHairline(backdrop(toUv(uCenter + vec2(uBodyX, 0.0) + p * uCssPx), 0.0), n, d, px, uFaceLight.zw), 0.95) * uTab.x * (1.0 - dark);
  }
  if (cover <= 0.0) return vec4(0.0, 0.0, 0.0, dark);
  vec3 seen = tabLens(p / uFaceCast.w);
  float depth = max(-d, 0.0);
  float weight = uTab.x * (1.0 - smoothstep(0.16, 0.4, depth / min(h.x, h.y)));
  if (weight > 0.0) {
    vec3 lit = faceFinish(seen, n, d, px, uFaceLight.xy, uFaceAim);
    lit *= 1.0 - min(faceLine(-d, px * 0.9, px) / max(cover, 1e-4), 1.0) * mix(0.16, 0.07 * (1.0 - abs(n.y)), uTab.w);
    seen = mix(seen, lit, weight);
  }
  return vec4(seen * cover, cover + dark * (1.0 - cover));
}
#endif
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
#ifdef FACE
// Corners that ease into the edges: a squircle at smoothing 0.8125, that of
// github.com/unzoid/liquid-glass (corners.glsl, MIT, notice in glass-surface.tsx), its fit as it
// stands. A corner of radius r keeps a circular arc in its middle and leaves it over a stretch that
// reaches (1 + s) r along each edge; a side too short for that eases in less (s). psi: the angle
// round the arc's centre from the edge's own axis. Returns rho / r and its slope.
vec2 squircleTurn(float s, float psi) {
  float from = 1.5707963 - 0.7853982 * s;
  if (s < 1e-3 || psi <= from) return vec2(1.0, 0.0);
  float span = 1.5707963 + atan(s) - from;
  float root = sqrt(1.0 + s * s);
  float m1 = s * root * span;
  float k1 = s * s * (-0.76417 + s * (0.00658 + s * (1.63745 - 0.77474 * s)));
  float k2 = s * s * (0.29963 + s * (-0.15395 + s * (0.60184 + 0.57503 * s)));
  float u = clamp((psi - from) / span, 0.0, 1.0);
  float v = 1.0 - u;
  float bump = u * u * v * v;
  float bumps = 2.0 * u * v * v - 2.0 * u * u * v;
  float at = 1.0 + u * u * ((3.0 - 2.0 * u) * (root - 1.0) + (u - 1.0) * m1) + k1 * bump + k2 * bump * u;
  float slope = u * (6.0 * v * (root - 1.0) + (3.0 * u - 2.0) * m1) + k1 * bumps + k2 * (bumps * u + bump);
  return vec2(at, slope / span);
}
float squircle(vec2 p, vec2 b, float r, float much) {
  r = min(r, min(b.x, b.y));
  vec2 q = abs(p) - b + r;
  float edge = max(q.x, q.y) - r;
  if (r < 1e-3) return edge;
  vec2 s = clamp(b / r - 1.0, 0.0, 0.8125 * much);
  float span = length(q);
  // The corner lies between the rays (1, -s.y) and (-s.x, 1).
  if (span < 1e-4 || q.y < -s.y * q.x || q.x < -s.x * q.y) return edge;
  float phi = atan(q.y, q.x);
  bool top = phi > 0.7853982;
  vec2 turn = squircleTurn(top ? s.x : s.y, top ? phi : 1.5707963 - phi);
  float slope = turn.y / turn.x;
  return max((span - r * turn.x) * inversesqrt(1.0 + slope * slope), edge);
}
#endif
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
#ifdef FACE
  if (uFaceMade.y > 0.0) return squircle(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z), uFaceMade.y);
#endif
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
float blobRect(vec2 p) {
#ifdef FACE
  if (uFrameOn.y > 0.0) return squircle(p - uBlob.xy, uBlob.zw, uBlobShape.x, 1.0);
#endif
  return roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x);
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(blobRect(p), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(blobRect(p), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

#ifdef FACE
// The frost of a frosted face: as frosted, averaged as colour^gamma (uFaceBend.w).
vec3 faceFrost(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += pow(max(backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod), vec3(0.0)), vec3(uFaceBend.w)) * w;
    total += w;
  }
  return pow(sum / total, vec3(1.0 / uFaceBend.w));
}
// A frosted face at a point (design units) d from the rim, n the way out there. frost: what lies behind,
// already bent and blurred. The tone, the colour around it caught by the rim, and the light.
vec3 faceGlass(vec3 frost, vec2 local, vec2 n, float d) {
  float px = uDevicePx / uCssPx;
  float dist = d / uCssPx;
  float within = max(-dist, 0.0);
  float halfMin = min(uHalf.x, uHalf.y) / uCssPx;
  float luma = faceLuma(frost);
  float most = max(max(frost.r, frost.g), frost.b);
  float chroma = most - min(min(frost.r, frost.g), frost.b);
  float saturation = uFace.w * (1.0 - 0.38 * smoothstep(0.12, 0.72, chroma));
  // (No lift: clear glass, which has no tone of its own.)
  vec3 seen = uFace.x > 0.0 ? clamp(vec3(uFace.x + luma * (uFace.y - uFace.z * luma)) + (frost - luma) * saturation, 0.0, 1.0) : frost;
  // The outermost point sees both sides of the edge.
  if (within < 1.0 && uFace.x > 0.0) {
    float outer = max(16.0, halfMin * 0.5) * tabProfile(within, max(16.0, halfMin * 0.4));
    seen = mix(seen, faceFrost(uCenter + local + n * outer * uCssPx, uFaceMore.y), 0.6 * (1.0 - within));
  }
  if (uFaceTint.a > 0.0) seen = mix(seen, clamp(uFaceTint.rgb * (0.75 + 0.5 * faceLuma(seen)), 0.0, 1.0), uFaceTint.a);
  vec3 lit = faceFinish(seen, n, dist, px, uFaceLight.xy, uFaceAim);
  // Colour brighter than what is under the rim, up to 60px off, spills onto it.
  bool crisp = uFaceMore.y <= 0.0;
  float reach = min(crisp ? 5.0 : 12.0, 0.6 * halfMin);
  if (within < reach && uFaceAim >= 0.0) {
    float wash = 1.0 - within / reach;
    vec2 edge = uCenter + local - n * d;
    vec2 ray = n * 60.0 * uCssPx;
    // (Read from the picture of the surroundings: the glass's own ends well before that.)
    float soft = uFaceMore.y * 1.6;
    vec3 nearby;
    if (crisp) {
      // Sharp glass: a narrow fan of points, so that one stroke counts for little.
      vec2 side = vec2(-ray.y, ray.x) * 0.1;
      nearby = 0.24 * around(edge + ray * 0.24 - side, 0.0) + 0.22 * around(edge + ray * 0.4 + side, 0.0) + 0.2 * around(edge + ray * 0.57, 0.0) + 0.18 * around(edge + ray * 0.76 - side, 0.0) + 0.16 * around(edge + ray * 0.98 + side, 0.0);
    } else {
      vec3 far = around(edge + ray, soft);
      nearby = max(0.42 * around(edge + ray * 0.33, soft) + 0.34 * around(edge + ray * 0.66, soft) + 0.24 * far, 0.62 * far);
    }
    float hue = max(max(nearby.r, nearby.g), nearby.b) - min(min(nearby.r, nearby.g), nearby.b);
    if (hue > 0.008) {
      vec3 delta = max(nearby - around(edge, soft), vec3(0.0));
      float peak = max(max(delta.r, delta.g), delta.b);
      if (peak > 0.0) {
        float bevel = faceLine(-dist, 1.2, px) / max(faceCover(dist, px), 1e-4);
        vec2 off = (local - n * d - vec2(uBodyX, 0.0)) / uHalf;
        float glint = 1.0 - smoothstep(0.0, 0.75, abs(dot(off, vec2(-n.y, n.x))));
        lit += (1.0 - lit) * delta * (crisp ? 0.55 : inversesqrt(0.05 + peak)) * smoothstep(0.008, 0.075, hue) * (0.3 * wash * wash + (0.66 + 0.2 * glint) * bevel);
      }
    }
  }
  return lit;
}
#endif
void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);
#ifdef FACE
  bool faced = uFaceBend.x > 0.0;
  // Laid over the lens's own glass: that one is drawn too, and has the frost's own pass to itself.
  bool blends = faced && uFaceMore.x < 1.0;
  if (faced && uTab.x > 0.0) {
    outColor = pre ? vec4(0.0) : tabFace((local - vec2(uBodyX, 0.0)) / uCssPx);
    return;
  }
#endif

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + Σ r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  // (uRoom: what the canvas keeps at its sides and top for the glass alone. The shadow ends before it.)
  float border = min(min(px.x - uRoom.x, px.y - uRoom.y), min(uSize.x - px.x - uRoom.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  // One glass over the other, the upper one's shadow falls across the line between the two, onto
  // the lower one's side, and the shared place (ny) there says "above my middle: no shadow": the
  // shadow would stop at the line. So stacked glasses each cast their own shadow whole, on both
  // sides of the line, as two that have not melted do (see share below). stacked: 0 for glasses
  // side by side, where nothing of this is done, to 1 for one right over the other.
  float stacked = 0.0;
  if (uNearCount > 0.0) {
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      vec4 n = uNear[i];
      float gapX = abs(n.x - uBodyX) - uHalf.x - n.z;
      float gapY = abs(n.y) - uHalf.y - n.w;
      stacked = max(stacked, smoothstep(0.0, 1.0, (gapY - gapX) / max(min(uHalf.y, n.w), 1e-3)));
    }
    if (stacked > 0.0) {
      bool alone = uBlobShape.y > 0.0 && uBlobLine.z > 0.5;
      vec2 nearAt = local - vec2(0.0, uShadowOffset);
      vec2 farAt = local - vec2(0.0, uShadowOffset * 1.6);
      float ownNear = 1.0 - smoothstep(-6.0, uShadowSoft, alone ? bodyShape(nearAt) : selfShape(nearAt));
      float ownFar = 1.0 - smoothstep(-10.0, uShadowSoft * 1.5, alone ? bodyShape(farAt) : selfShape(farAt));
      float ownFade = smoothstep(-0.1, 0.9, local.y / uHalf.y) * 0.92 + 0.08;
      float ownOutside = mix(smoothstep(-4.0, 14.0, mine), 1.0, uShadowFlush);
      float own = clamp((ownNear + ownFar) * uShadow * ownFade * ownOutside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
      sh = mix(sh, own, stacked);
    }
  }
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));
#ifdef FACE
  if (faced) {
    float shade = uFaceCast.z * (1.0 - faceEdge(caster(local - vec2(0.0, uFaceCast.x * uCssPx)) / (uFaceCast.y * uCssPx)));
    float d = dist / uCssPx;
    if (d < 2.5) {
      float e = 0.5 * uCssPx;
      vec2 n = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);
      shade += (1.0 - shade) * faceHairline(backdrop(toUv(uCenter + local), 0.0), n, d, uDevicePx / uCssPx, uFaceLight.zw);
    }
    outsideCol = mix(outsideCol, vec4(0.0, 0.0, 0.0, shade), uFaceMore.x);
  }
  // Where the frame of a Card goes: all of the shape, or what came out of the body.
  float frameHere = uFrameOn.y > 0.0 ? max(uFrameOn.x, uBlobShape.y > 0.0 ? smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners)) : 0.0) : 0.0;
  vec2 frameOut = vec2(0.0, -1.0);
  if (frameHere > 0.0 && dist > -18.0 * uCssPx && dist < 2.5 * uCssPx) {
    float e = 0.5 * uCssPx;
    frameOut = normalize(vec2(shape(local + vec2(e, 0.0)) - shape(local - vec2(e, 0.0)), shape(local + vec2(0.0, e)) - shape(local - vec2(0.0, e))) + 1e-6);
    float line = frameHere * faceHairline(backdrop(toUv(uCenter + local), 0.0), frameOut, dist / uCssPx, uDevicePx / uCssPx, uFrame.zw);
    outsideCol = vec4(0.0, 0.0, 0.0, line) + outsideCol * (1.0 - line);
  }
#endif

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
#ifdef FACE
  if (faced && !blends) aa = 0.8 * uDevicePx;
#endif
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    // (Stacked, each casts its own shadow on both sides: see stacked above.)
    outsideCol *= stacked > 0.0 ? mix(share, 1.0, stacked) : share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

#ifdef FACE
  vec3 faceBody = vec3(0.0);
  float faceShare = blends ? uFaceMore.x * (uBlobShape.y > 0.0 ? 1.0 - smoothstep(-2.0, uFaceMore.z, bodyRect(local - vec2(uBodyX, 0.0), uCorners)) : 1.0) : 1.0;
  if (faced && faceShare > 0.0 && !(pre && blends)) {
    float e = 0.5 * uCssPx;
    vec2 n = normalize(vec2(shape(local + vec2(e, 0.0)) - shape(local - vec2(e, 0.0)), shape(local + vec2(0.0, e)) - shape(local - vec2(0.0, e))) + 1e-6);
    float halfMin = min(uHalf.x, uHalf.y);
    float pull = halfMin * uFaceBend.y * tabProfile(max(-dist, 0.0), clamp(uFaceBend.x * uCssPx, uCssPx, halfMin));
    float deep = pre || blends ? 0.0 : frostDeep(dist);
    vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
    if (deep < 1.0) {
      vec2 at = uCenter + local;
      vec3 here = uFaceMore.y > 0.0 ? faceFrost(at - n * pull, uFaceMore.y) : backdrop(toUv(at - n * pull), 0.0);
      float parted = uFaceMade.x * pull / max(halfMin * uFaceBend.y, 1e-3);
      if (parted > 0.001) {
        vec2 red = at - n * pull * (1.0 - parted);
        vec2 blue = at - n * pull * (1.0 + parted);
        here.r = uFaceMore.y > 0.0 ? faceFrost(red, uFaceMore.y).r : backdrop(toUv(red), 0.0).r;
        here.b = uFaceMore.y > 0.0 ? faceFrost(blue, uFaceMore.y).b : backdrop(toUv(blue), 0.0).b;
      }
      frost = mix(here, frost, deep);
    }
    if (pre) {
      outColor = vec4(frost, 1.0);
      return;
    }
    vec3 face = faceGlass(frost * (1.0 - uFaceBend.z), local, n, dist);
    faceBody = face;
    if (uFaceAim >= 0.0) {
      // The light of a press is the kit's own (GLOW, LIGHT).
      float glow = glowAt;
      if (uNearCount > 0.0) glow = glow * ownLight + glowNear;
      float faceL = max(faceLuma(face), 1e-4);
      face *= pow(faceL, 1.0 / (1.0 + glow)) / faceL;
      float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
      if (uNearCount > 0.0) white = white * ownLight + lightNear;
      face = mix(face, vec3(1.0), min(white, 1.0));
      if (!blends) {
        outColor = mix(outsideCol, vec4(clamp(face, 0.0, 1.0), 1.0), mask * cover);
        return;
      }
      faceBody = face;
    }
  }
#endif

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
#ifdef FACE
  if (faced && !blends) {
    // Under the kit's own light: everything below is what liquid glass gets.
    glass = faceBody;
  } else if (uTab.x > 0.0) {
    glass = tabLens((local - vec2(uBodyX, 0.0)) / (uCssPx * uFaceCast.w));
  } else
#endif
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
#ifdef FACE
  if (blends && uFaceAim < 0.0) glass = mix(glass, faceBody, faceShare);
#endif
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
#ifdef FACE
  if (frameHere > 0.0 && dist > -18.0 * uCssPx) {
    float px = uDevicePx / uCssPx;
    float d = dist / uCssPx;
    vec3 framed = faceFinish(clamp(glass, 0.0, 1.0), frameOut, d, px, uFrame.xy, 0.0);
    // Colour brighter than what is under the rim spills onto it, as on the Card. (It is read from
    // the glass's own picture of the page, so from no further off than that has room for.)
    if (d > -12.0) {
      float wash = 1.0 + min(d, 0.0) / 12.0;
      vec2 edge = uCenter + local - frameOut * dist;
      vec2 ray = frameOut * 24.0 * uCssPx;
      float lod = log2(max(12.0 * uCssPx * uUnit, 1.0));
      vec3 nearby = 0.4 * backdrop(toUv(edge + ray * 0.33), lod) + 0.35 * backdrop(toUv(edge + ray * 0.66), lod) + 0.25 * backdrop(toUv(edge + ray), lod);
      vec3 delta = max(nearby - backdrop(toUv(edge), lod), vec3(0.0));
      float peak = max(max(delta.r, delta.g), delta.b);
      float hue = max(max(nearby.r, nearby.g), nearby.b) - min(min(nearby.r, nearby.g), nearby.b);
      if (peak > 0.0 && hue > 0.008) {
        float bevel = faceLine(-d, 1.2, px) / max(faceCover(d, px), 1e-4);
        framed += (1.0 - framed) * delta * inversesqrt(0.05 + peak) * smoothstep(0.008, 0.075, hue) * (0.3 * wash * wash + 0.76 * bevel);
      }
    }
    glass = mix(glass, framed, frameHere);
  }
  if (blends && uFaceAim >= 0.0) glass = mix(glass, faceBody, faceShare);
#endif
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;function uo(){const p=document.createElement("canvas"),a=p.getContext("webgl2",{failIfMajorPerformanceCaveat:!0,alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!a)return null;const S=(e,t)=>{const s=a.createShader(e);return s?(a.shaderSource(s,t),a.compileShader(s),s):null},G=S(a.VERTEX_SHADER,io),ne=S(a.FRAGMENT_SHADER,Ta),$=a.createProgram();if(!G||!ne||!$)return null;if(a.attachShader($,G),a.attachShader($,ne),a.linkProgram($),!a.getProgramParameter($,a.LINK_STATUS)){for(const e of[G,ne])a.getShaderParameter(e,a.COMPILE_STATUS)||console.warn("[liquid-glass] shader failed to compile",a.getShaderInfoLog(e));return null}a.useProgram($),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW);const Te=a.getAttribLocation($,"a");a.enableVertexAttribArray(Te),a.vertexAttribPointer(Te,2,a.FLOAT,!1,0,0);const be=()=>{const e=document.createElement("canvas");return{canvas:e,ctx:e.getContext("2d")}},ee=e=>{a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,e?a.LINEAR_MIPMAP_LINEAR:a.LINEAR)},we=e=>{const t=a.createTexture();return a.bindTexture(a.TEXTURE_2D,t),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,1,1,0,a.RGBA,a.UNSIGNED_BYTE,new Uint8Array(4)),ee(e),e&&a.generateMipmap(a.TEXTURE_2D),t},Q=be(),Pe=(e,t,s,r)=>e.tex&&e.w===t&&e.h===s?(a.bindTexture(a.TEXTURE_2D,e.tex),!1):(e.tex&&a.deleteTexture(e.tex),e.tex=a.createTexture(),a.bindTexture(a.TEXTURE_2D,e.tex),ee(r),a.texStorage2D(a.TEXTURE_2D,r?Math.floor(Math.log2(Math.max(t,s)))+1:1,a.RGBA8,t,s),e.w=t,e.h=s,!0),Se=(e,t,s,r)=>{const i=t.width,n=t.height;if(Pe(e,i,n,s)&&(r=null),r&&Q.ctx){const o=Math.min(i,Math.max(Q.canvas.width,r.w)),h=Math.min(n,Math.max(Q.canvas.height,r.h));(Q.canvas.width!==o||Q.canvas.height!==h)&&(Q.canvas.width=o,Q.canvas.height=h),r={x:Math.min(r.x,i-o),y:Math.min(r.y,n-h),w:o,h};const d=Q.ctx;d.globalCompositeOperation="copy",d.imageSmoothingEnabled=!1,d.drawImage(t,r.x,r.y,r.w,r.h,0,0,r.w,r.h),a.texSubImage2D(a.TEXTURE_2D,0,r.x,n-r.y-r.h,a.RGBA,a.UNSIGNED_BYTE,Q.canvas)}else r=null,a.texSubImage2D(a.TEXTURE_2D,0,0,0,a.RGBA,a.UNSIGNED_BYTE,t);return s&&a.generateMipmap(a.TEXTURE_2D),r??null},Ve=be(),zt=be();if(!Ve.ctx||!zt.ctx)return null;const Sa=12,Ce=new Map;let ka=0;const Ut=(e,t)=>{const s=be();return s.canvas.width=e,s.canvas.height=t,s},Ea=(e,t,s,r)=>{const i=`${e}x${t}|${s}x${r}`;let n=Ce.get(i);if(!n){if(Ce.size>=Sa){let o="",h=1/0;for(const[g,b]of Ce)b.used<h&&([o,h]=[g,b.used]);const d=Ce.get(o);for(const g of d?[d.back,d.front]:[])g&&(g.canvas.width=g.canvas.height=0);Ce.delete(o)}Ce.set(i,n={back:Ut(e,t),front:null,used:0})}return s&&!n.front&&(n.front=Ut(s,r)),n.used=++ka,n},Fa={most:2},Ca=(e,t)=>{const s=e.refraction;if(!s||e.blob?.material||v(s.blurMix??1)<1)return 0;const r=Math.max(0,s.blur??0)*Math.min(1,Math.max(.05,e.tune?.frostEdge??1))*t;return r>0?v(Math.floor(Math.log2(r*.8)-.5),0,Fa.most):0},Ke=new Map,de=be();if(!de.ctx)return null;const pt=[],ie=new Map,te=.5,Je=new Set,Dt=.25,Ba=2,ke=document.createElement("canvas"),Ne=ke.getContext("2d",{willReadFrequently:!0}),Ra=e=>{if(!Ne)return null;const t=Math.max(1,Math.round(e.width*Dt)),s=Math.max(1,Math.round(e.height*Dt));return(ke.width<t||ke.height<s)&&(ke.width=Math.max(ke.width,t),ke.height=Math.max(ke.height,s)),Ne.globalCompositeOperation="copy",Ne.imageSmoothingQuality="high",Ne.drawImage(e,0,0,e.width,e.height,0,0,t,s),Ne.getImageData(0,0,t,s).data},La=(e,t)=>{if(e.length!==t.length)return!0;for(let s=0;s<e.length;s++)if(Math.abs(e[s]-t[s])>Ba)return!0;return!1};let ze;const xt=()=>{if(ze!==void 0)return ze;ze=null;const e=S(a.FRAGMENT_SHADER,lo),t=a.createProgram(),s=a.createFramebuffer();return!e||!t||!s||(a.attachShader(t,G),a.attachShader(t,e),a.bindAttribLocation(t,Te,"a"),a.linkProgram(t),!a.getProgramParameter(t,a.LINK_STATUS))?null:(a.useProgram(t),a.uniform1i(a.getUniformLocation(t,"uWas"),4),a.uniform1i(a.getUniformLocation(t,"uNext"),5),a.useProgram(j.program),ze={program:t,at:a.getUniformLocation(t,"uMix"),fbo:s,sure:!1})},Qe=e=>{[e.pic,e.next]=[e.next,e.pic],e.since=0},Aa=(e,t,s,r)=>{const i=xt();if(!i)return Qe(e);if(a.activeTexture(a.TEXTURE4),a.bindTexture(a.TEXTURE_2D,e.was.tex),a.activeTexture(a.TEXTURE5),a.bindTexture(a.TEXTURE_2D,e.next.tex),a.activeTexture(a.TEXTURE2),Pe(e.pic,e.w,e.h,!0),a.bindFramebuffer(a.FRAMEBUFFER,i.fbo),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,e.pic.tex,0),!i.sure&&(i.sure=!0,a.checkFramebufferStatus(a.FRAMEBUFFER)!==a.FRAMEBUFFER_COMPLETE))return a.bindFramebuffer(a.FRAMEBUFFER,null),ze=null,Qe(e);a.viewport(0,0,e.w,e.h),a.useProgram(i.program),a.uniform4f(i.at,e.dx,e.dy,t,0),a.drawArrays(a.TRIANGLES,0,3),a.bindFramebuffer(a.FRAMEBUFFER,null),a.useProgram(j.program),a.viewport(0,0,s,r),a.generateMipmap(a.TEXTURE_2D)},bt=400,Pa=2e3;let Ze=!1,Ot=!1;const Ue={back:we(!0),front:we(!1)};a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,Ue.front),a.activeTexture(a.TEXTURE0);const Na=120,wt={reach:48,after:600};a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!0),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0);const et={area:15e4,sigma:5,texel:2.5,most:3},A={tex:null,fbo:null,w:0,h:0,broken:!1},za=(e,t)=>{if(A.broken)return!1;if(A.tex&&A.w>=e&&A.h>=t)return!0;const s=Math.max(A.w,e),r=Math.max(A.h,t);return A.tex&&a.deleteTexture(A.tex),A.tex=a.createTexture(),a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,A.tex),ee(!1),a.texStorage2D(a.TEXTURE_2D,1,a.RGBA8,s,r),A.fbo??=a.createFramebuffer(),a.bindFramebuffer(a.FRAMEBUFFER,A.fbo),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,A.tex,0),A.broken=a.checkFramebufferStatus(a.FRAMEBUFFER)!==a.FRAMEBUFFER_COMPLETE,a.bindFramebuffer(a.FRAMEBUFFER,null),A.w=s,A.h=r,!A.broken},Xt=e=>(a.useProgram(e),a.uniform1i(a.getUniformLocation(e,"uBack"),0),a.uniform1i(a.getUniformLocation(e,"uFront"),1),a.uniform1i(a.getUniformLocation(e,"uAround"),2),a.uniform1i(a.getUniformLocation(e,"uFrostPic"),3),{program:e,at:new Map,held:new Map,frostPassAt:a.getUniformLocation(e,"uFrostPass"),frostPassHeld:0}),tt=Xt($);let j=tt,ae;const _t=()=>{if(ae!==void 0)return;ae=null;const e=S(a.FRAGMENT_SHADER,Ta.replace(`
`,`
#define FACE
`)),t=a.createProgram();!e||!t||(a.attachShader(t,G),a.attachShader(t,e),a.bindAttribLocation(t,Te,"a"),a.linkProgram(t),ae={started:t})},Ua=()=>(_t(),ae?ae.ready?ae.ready:a.getProgramParameter(ae.started,a.LINK_STATUS)?ae.ready=j=Xt(ae.started):(console.warn("[liquid-glass] the frosted surface failed to compile",a.getAttachedShaders(ae.started)?.map(e=>a.getShaderInfoLog(e)).join(" ")),ae=null,tt):tt),Da=e=>{const{at:t}=j;return t.has(e)||t.set(e,a.getUniformLocation(j.program,e)),t.get(e)??null},fe=[],Be=[],De=[],c=(e,t,s,r,i)=>{Be.push(e),De.push(s===void 0?1:r===void 0?2:i===void 0?3:4),fe.push(t,s??0,r??0,i??0)},Oa=()=>{const{held:e}=j;for(let t=0;t<Be.length;t++){const s=t*4,r=fe[s],i=fe[s+1],n=fe[s+2],o=fe[s+3];let h=e.get(Be[t]);if(h&&h[0]===r&&h[1]===i&&h[2]===n&&h[3]===o)continue;h?[h[0],h[1],h[2],h[3]]=[r,i,n,o]:e.set(Be[t],h=[r,i,n,o]);const d=Da(Be[t]);De[t]===1?a.uniform1f(d,r):De[t]===2?a.uniform2f(d,r,i):De[t]===3?a.uniform3f(d,r,i,n):a.uniform4f(d,r,i,n,o)}},It=new WeakMap,le=new Set,Ht=window.matchMedia("(prefers-reduced-motion: reduce)");let at=!1;const vt=document.createElement("canvas");vt.width=vt.height=1;const Oe=vt.getContext("2d",{willReadFrequently:!0}),Xa=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,ot=new Map,_a=e=>{if(!Oe)return[1,1,1,1];const t=Xa.test(e)&&!/currentcolor/i.test(e),s=t?ot.get(e):void 0;if(s)return[s[0],s[1],s[2],s[3]];const r=document.createElement("span");r.style.color=e,document.body.appendChild(r);const i=getComputedStyle(r).color;r.remove(),Oe.clearRect(0,0,1,1),Oe.fillStyle=i,Oe.fillRect(0,0,1,1);const[n,o,h,d]=Oe.getImageData(0,0,1,1).data;return t&&(ot.size>400&&ot.clear(),ot.set(e,[n/255,o/255,h/255,d/255])),[n/255,o/255,h/255,d/255]},F={x:0,y:0,active:!1,moved:!1,mix:0},P={x:0,y:0,over:null,id:-1},oe=new Map;let yt=!1;const K=e=>e.canvas.parentElement,Gt=e=>!!e.blob&&Math.abs(P.x-(e.sx-e.bodyX+e.blob.x))<=e.blob.hx&&Math.abs(P.y-(e.sy+e.blob.y))<=e.blob.hy,Wt=(e,t)=>{if((Math.abs(P.x-t.sx)>t.hx||Math.abs(P.y-t.sy)>t.hy)&&!Gt(t))return!1;if(t.free)return!0;const s=K(e);return!!s&&P.over instanceof Node&&s.contains(P.over)&&!s.matches(':disabled, [data-disabled], [aria-disabled="true"]')},Ia=e=>{const t=K(e);for(const[s,r]of oe){const i=K(s);if(s!==e&&!r.free&&s.visible&&t&&i&&i!==t&&t.contains(i)&&Wt(s,r))return!1}return!0},Ha=(e,t,s)=>{const r=oe.get(e);if(!r)return!1;const i=r.press||r.key,n=i?he.press:0;if(s){const o=r.glow.x!==n;return r.glow.x=n,r.glow.v=0,o}return Ye(r.glow,n,i?{omega:2*Math.PI/Math.max(he.rise,.01),zeta:v(1-he.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(he.fade,.01),zeta:1},t)},qt=":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])",me=new Map,st=(e,t=!1)=>{if(t)return{...st(e),...ao};if(e<=0)return $e;if(e>=1)return Nt;const s={...$e};for(const r of Object.keys(s))s[r]=je($e[r],Nt[r],e);return s},Xe=(e,t,s,r,i,n=!1,o=!1)=>{const h=K(e);if(!h)return null;let d=me.get(e);d||me.set(e,d={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1,halo:!1,brief:!1});const g=h.getBoundingClientRect();d.glow.x<.08&&(d.spread.x=d.spread.v=0),d.x=t===void 0?0:v(t-(g.left+g.width/2),-g.width/2,g.width/2),d.y=s===void 0?0:v(s-(g.top+g.height/2),-g.height/2,g.height/2),d.choice=!!r,d.halo=n,d.brief=o,d.height=(r??i??h).offsetHeight,d.small=r?0:1-mt(2,2.4,(i??h).offsetWidth/Math.max(d.height,1));const b=st(d.small,d.brief),f=e.button===!0?1:e.flash??1;return d.level=Math.min(Math.max(d.glow.x,0)+(r?b.select:f),b.stack*f),d.hold=b.hold,C(),d},Ga=(e,t,s)=>{const r=me.get(e);if(!r)return!1;if(s){const g=r.glow.x!==0;return r.glow.x=r.glow.v=r.spread.x=r.spread.v=r.hold=0,g}const i=r.by!==-1||r.key||r.hold>0,n=r.hold>0;r.hold=Math.max(0,r.hold-t);const o=st(r.small,r.brief),h=Ye(r.glow,i?r.level:0,{omega:i?o.riseSpeed:o.fadeSpeed,zeta:1},t),d=Ye(r.spread,i||r.glow.x>.004?1:0,{omega:o.spreadSpeed,zeta:1},t);return n||h||d&&r.glow.x>.004},Yt=e=>{const t=me.get(e);if(!t||t.glow.x<=.004)return;const s=st(t.small,t.brief),r=Math.max(.5,e.grow??1),i=v(t.spread.x),n=t.choice?s.selectReach+s.selectSpread*i:s.reach+s.spread*i;return{x:t.x/r,y:t.y/r,r:t.height*n,amount:Math.max(0,t.glow.x)*s.amount,blob:1,halo:t.halo?{around:"body",amount:s.halo}:void 0}},ue=new Map,$t=e=>{let t=ue.get(e);return t||ue.set(e,t={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:"",scaled:""}),t},jt=(e,t)=>{const s=e.getBoundingClientRect();return{x:s.left+s.width/2-t.x.x,y:s.top+s.height/2-t.y.x}},Vt=(e,t)=>{t.by=null,e.held=!1},Wa=(e,t,s)=>{const r=ue.get(e);if(!r&&e.grow===void 0)return!1;const i=K(e);if(!i)return!1;const n=r??$t(e);n.by&&e.pull!==!0&&Vt(e,n);let o=1,h=1,d=!1;if(s)n.x.x=n.x.v=n.y.x=n.y.v=n.driftX=n.driftY=0;else if(n.by||n.x.x!==0||n.y.x!==0||n.x.v!==0||n.y.v!==0||n.driftX!==0||n.driftY!==0){const R=Math.max(i.offsetWidth,1),k=Math.max(i.offsetHeight,1),L=Math.max(R,k),N=L<=D.smallUntil;let X=0,W=0;const M=n.by;if(M){const O=jt(i,n),Le=N?M.nowX-M.x-(O.x-M.cx):M.nowX-v(M.nowX,O.x-R/2,O.x+R/2),ge=N?M.nowY-M.y-(O.y-M.cy):M.nowY-v(M.nowY,O.y-k/2,O.y+k/2),We=N?D.smallReach+D.smallReachPerPx*L:Math.min(D.reachMax,D.reach+D.reachPerPx*L);X=ya(Le,We,D.resistance),W=ya(ge,We,D.resistance),t>0&&(n.driftX+=((O.x-M.lastX)/t-n.driftX)*Math.min(1,t*D.driftIn),n.driftY+=((O.y-M.lastY)/t-n.driftY)*Math.min(1,t*D.driftIn)),M.lastX=O.x,M.lastY=O.y}else n.driftX=Math.abs(n.driftX)<1?0:n.driftX*Math.exp(-t*D.driftOut),n.driftY=Math.abs(n.driftY)<1?0:n.driftY*Math.exp(-t*D.driftOut);const _=M?{omega:2*Math.PI/(D.follow+D.followPerPx*M.size),zeta:1}:{omega:2*Math.PI/D.release,zeta:1-D.releaseBounce},dt=Ye(n.x,X,_,t),Ee=Ye(n.y,W,_,t),He=N?D.smallStretchMax:D.stretchMax,Ge=(O,Le,ge)=>Math.min(He,D.stretch*Math.abs(O.x)/Le+D.stretchPerSpeed*Math.abs(O.v)+D.stretchPerDrift*Math.abs(ge)),q=Ge(n.x,R,n.driftX),T=Ge(n.y,k,n.driftY);o=(1+q)/Math.sqrt(1+T),h=(1+T)/Math.sqrt(1+q),d=!!M||dt||Ee||n.driftX!==0||n.driftY!==0}const g=Math.abs(n.x.x)>.01||Math.abs(n.y.x)>.01,b=`${n.x.x.toFixed(3)}px`,f=`${n.y.x.toFixed(3)}px`,u=g?n.own?`calc(${n.own[0]} + ${b}) calc(${n.own[1]??"0px"} + ${f})`:`${b} ${f}`:"",m=e.grow??1,x=Math.abs(o-1)<1e-4&&Math.abs(h-1)<1e-4,w=x?m===1?"":m.toFixed(4):`${(m*o).toFixed(5)} ${(m*h).toFixed(5)}`;(u!==n.moved||w!==n.scaled)&&(d=!0),u!==n.moved&&(i.style.translate=n.moved=u),w!==n.scaled&&(i.style.scale=n.scaled=w);const B=e.pulled??(e.pulled={x:0,y:0,sx:1,sy:1});return B.x=g?n.x.x:0,B.y=g?n.y.x:0,B.sx=x?1:o,B.sy=x?1:h,d},Mt=e=>{const t=F.x-e.screenX,s=F.y-e.screenY,r=Math.hypot(t,s),i=e.cursorLight||e.face?.follow?F.mix:0;return{aim:i>0&&r>.5?Math.round(Math.atan2(s,t)*(360/Math.PI))*Math.PI/360:-Math.PI/2,mix:i}},Kt=(e,t)=>{const s=t.pointerLight!==!1?v(e.glow.x):0;if(s<=0)return null;const r=.2126*t.surface[0]+.7152*t.surface[1]+.0722*t.surface[2],i=e.onBlob&&e.blob?Math.max(e.blob.hx,e.blob.hy):Math.max(t.hx,t.hy),n=v(he.size*2*i,he.sizeMin,Math.max(he.sizeMin,he.sizeMax));return[e.x,e.y,n,s*v(je(he.strengthDark,he.strength,mt(.25,.6,r)))]},rt=4,Jt=Array.from({length:rt},(e,t)=>["uNear","uNearShape","uNearTint","uNearLine","uNearLook","uNearShade","uNearMirror","uNearGlow","uNearLight"].map(s=>`${s}[${t}]`)),qa=Array.from({length:rt},(e,t)=>`uNearPair[${t}]`),Re=Jt[0].length*4+2,Tt=e=>e.refraction?e.strength*Math.max(0,e.tune?.mirror??1)*v((1-(e.face?.kitLight??e.refraction.frost))/.4):0,Ya=e=>{const t=e.reflection?v(e.reflection.height*y.reach,y.reachMin,Math.max(y.reachMin,y.reachMax)):0;return{deep:Math.max(.01,y.depth)*Math.max(1,Math.min(e.hx,e.hy,t||1/0)),reach:Tt(e)>0&&e.reflection?t:0,soft:Math.max(0,y.soft)*t}},ve=new Map;let St=new Set,nt=!1;const $a=(e,t)=>{const s=K(e);if(!s||!t||t.width<2||t.height<2)return null;const r=t.scale&&t.scale>0?t.scale:1,i=Math.max(0,Math.min(t.radius,t.hx-.5,t.hy-.5)),n=t.refraction?(t.band??0)*t.unit:0;return{v:e,m:t,host:s,dialog:s.closest('dialog, [role="dialog"], [role="alertdialog"]'),g:r,sx:t.screenX,sy:t.screenY,x:t.screenX+t.bodyX*r,y:t.screenY,hx:Math.max(t.hx,.5*t.unit)*r,hy:Math.max(t.hy,.5*t.unit)*r,r:i*r,fr:Math.min(Math.max(i,n),Math.max(0,Math.min(t.hx,t.hy)-.5))*r,rest:no*t.unit*r,du:t.unit*r}},Qt=e=>Number.parseInt(getComputedStyle(e).zIndex)||0,ja=(e,t,s,r,i)=>{const n=1/e.du,o=t.m,h=o.refraction,d=o.border?Math.max(0,o.borderWidth??1):0,g=o.border??o.color;i.push((t.x-e.sx)*n,(t.y-e.sy)*n,t.hx*n,t.hy*n),i.push(t.r*n,t.fr*n,Math.max(s*n,.001),Math.max(o.bevel,2)*t.du*n),i.push(o.color[0],o.color[1],o.color[2],h?v(h.frost):0),i.push(g[0],g[1],g[2],d>0?v(o.borderAlpha??1):0),i.push((h?.refract??0)*t.du*n,h?1:0,d*t.g*n,Mt(o).aim),i.push(o.shadow*o.strength,o.shadowSoftness*t.du*n,o.shadowOffset*t.du*n,t.du*n);const b=Ya(o),f=Tt(e.m);i.push(b.deep*t.g*n,b.reach*t.g*n,b.soft*t.g*n,f>0?Tt(o)/f:0);const u=o.glow??Yt(t.v);u?i.push((t.sx+u.x*t.g-e.sx)*n,(t.sy+u.y*t.g-e.sy)*n,u.r*t.g*n,Math.max(0,u.amount)):i.push(0,0,1,0);const m=oe.get(t.v),x=m?Kt(m,o):null;x?i.push((t.sx+x[0]*t.g-e.sx)*n,(t.sy+x[1]*t.g-e.sy)*n,x[2]*t.g*n,x[3]):i.push(0,0,1,0);const[w,B]=[Qt(e.host),Qt(t.host)];i.push((w!==B?B>w:e.host.compareDocumentPosition(t.host)&Node.DOCUMENT_POSITION_FOLLOWING)?1:0,r)},Va=e=>{const t=[],s=new Set;for(const o of le){if(o.button!==!0||!o.visible)continue;s.add(o);let h=e.get(o);h===void 0&&e.set(o,h=o.lens(!1));const d=$a(o,h);d&&t.push(d)}St=s;const r=new Set,i=new Set,n=new Set;for(const o of t){const h=[];for(const u of t){if(u===o||o.dialog!==u.dialog||o.host.contains(u.host)||u.host.contains(o.host))continue;const m=oo(Math.min(o.rest,u.rest));if(m<=0)continue;const x=Math.max(Math.abs(u.x-o.x)-o.hx-u.hx,Math.abs(u.y-o.y)-o.hy-u.hy),w=m*(1-mt(.5,1,x/m));w>.05&&h.push({b:u,gap:x,k:w,join:(1-mt(m/4,m/2,x))*v(Me.light)})}h.sort((u,m)=>u.gap-m.gap);const d=[],g=[];for(const{b:u,k:m,join:x}of h.slice(0,rt))ja(o,u,m,x,d),g.push(u.host);const b=ve.get(o.v);((b?.length??0)!==d.length||d.some((u,m)=>u!==b[m]))&&r.add(o.v),d.length?(ve.set(o.v,d),n.add(o.v)):ve.delete(o.v);const f=o.v.near??[];(f.length!==g.length||g.some(u=>!f.includes(u)))&&(o.v.near=g.length?g:void 0,i.add(o.v))}for(const o of[...ve.keys()])n.has(o)||(ve.delete(o),r.add(o));return{changed:r,regrouped:i}},kt={grain:32,most:.85},Ka=(e,t,s,r,i,n)=>{const o=t.refraction;if(!o?.part||n||t.face||(o.blur??0)>0||(o.radial??0)>0||o.bezel&&o.bezel.depth>0||o.magnify<=-1||t.blob||t.droplet&&t.droplet.r>0||t.droplets?.length||e.button===!0&&Me.on&&ve.get(e)?.length)return null;const h=t.unit,d=o.magnify>=0?1:1/(1+o.magnify),g=Math.max(t.hx,h/2)+2,b=Math.max(t.hy,h/2)+2,f=Math.abs(o.refract)*(1+.35*Math.abs(o.dispersion))*h,u=Math.max(o.blurCenter,o.blurEdge)+Math.log2(Math.max(h*s/2.27,.001)),m=2**(Math.ceil(Math.max(u,0))+2)+4,x=(L,N,X)=>{const W=Math.max(0,Math.floor(v(L*s,0,X)-m)),M=Math.min(X,Math.ceil(v(N*s,0,X)+m)),_=Math.min(X,Math.ceil((M-W)/kt.grain)*kt.grain);return[Math.max(0,Math.min(W,X-_)),_]},[w,B]=x(t.cx+Math.min(0,d*(t.bodyX-g))-f,t.cx+Math.max(0,d*(t.bodyX+g))+f,r),[R,k]=x(t.cy-d*b-f,t.cy+d*b+f,i);return B*k<kt.most*r*i?{x:w,y:R,w:B,h:k}:null},Ja=(e,t)=>!e||!!t&&e.x<=t.x&&e.y<=t.y&&e.x+e.w>=t.x+t.w&&e.y+e.h>=t.y+t.h,_e={pad:3,most:.85},Qa=(e,t,s,r,i,n)=>{if(i||n||e.blob||e.droplet&&e.droplet.r>0||e.droplets?.length)return null;const o=e.unit,h=Math.max(e.hx/o,.5),d=Math.max(e.hy/o,.5);let g=h,b=d,f=d;if(e.face){const L=(2.6*e.face.shadow.sigma+e.face.shadow.y+3)/o;g=h+L,b=d+L,f=d+L}if((!e.face||(e.face.share??1)<1)&&e.shadow*e.strength>0){const L=e.shadowSoftness,N=e.shadowOffset;if(!(L>0)||!Number.isFinite(N))return null;g=Math.max(g,h+1.5*L),b=Math.max(b,d+Math.max(0,L-N,1.5*L-1.6*N)),f=Math.max(f,d+Math.max(0,L+N,1.5*L+1.6*N))}const u=o*t,m=(e.cx+e.bodyX)/o,x=e.cy/o,w=Math.max(0,Math.floor((m-g)*u)-_e.pad),B=Math.min(s,Math.ceil((m+g)*u)+_e.pad),R=Math.max(0,Math.floor((x-b)*u)-_e.pad),k=Math.min(r,Math.ceil((x+f)*u)+_e.pad);return B>w&&k>R&&(B-w)*(k-R)<_e.most*s*r?{x:w,y:R,w:B-w,h:k-R}:null},Et=(e,t,s,r,i=!1,n=!1)=>{const o=r!==void 0?r:e.lens(t);let h=It.get(e);if(h||It.set(e,h={sent:[],box:""}),!o||o.width<2||o.height<2){e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height),h.sent.length=0;return}const d=`${o.left}|${o.top}|${o.width}|${o.height}`;if(d!==h.box){h.box=d;const l=e.canvas.style;l.left=`${o.left}px`,l.top=`${o.top}px`,l.width=`${o.width}px`,l.height=`${o.height}px`}const g=Math.min(window.devicePixelRatio||1,2),b=Math.max(2,Math.round(o.width*g)),f=Math.max(2,Math.round(o.height*g));(e.canvas.width!==b||e.canvas.height!==f)&&(e.canvas.width=b,e.canvas.height=f,h.sent.length=0);const u=o.unit,m=o.refraction;let x=!0,w,B;const R=!!m&&m.paint.length>1,k=Ca(o,g),L=m?.part?Ka(e,o,g,b,f,k):null;if(m){w=Ke.get(e),w||Ke.set(e,w={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0,held:null,near:-1/0});const l=performance.now(),z=w.w===b&&w.h===f&&w.skip===k,H=Ja(w.held,L);F.active&&Math.abs(F.x-o.screenX)<=o.width/2+wt.reach&&Math.abs(F.y-o.screenY)<=o.height/2+wt.reach&&(w.near=l);const V=n&&l-w.near>wt.after;if(x=!s&&z&&H&&(i||V||l-w.at<Na),!x){const se=k?Math.max(2,Math.ceil(b/2**k)):b,re=k?Math.max(2,Math.ceil(f/2**k)):f,U=Ea(se,re,R?b:0,R?f:0);U.back.ctx.setTransform(1,0,0,1,0,0),U.back.ctx.clearRect(0,0,se,re),k?U.back.ctx.setTransform(se/o.width,0,0,re/o.height,0,0):U.back.ctx.setTransform(g,0,0,g,0,0),R&&U.front&&(U.front.ctx.setTransform(1,0,0,1,0,0),U.front.ctx.clearRect(0,0,b,f),U.front.ctx.setTransform(g,0,0,g,0,0)),x=m.paint(U.back.ctx,(U.front??zt).ctx)===!1&&z&&H,x||(B=U,w.w=b,w.h=f,w.skip=k,w.at=l)}}fe.length=Be.length=De.length=0;const N=m?v((1-(o.face?.kitLight??m.frost))/.4):0,X=o.strength*Math.max(0,o.tune?.mirror??1)*N,W=!!o.face&&o.face.kitLight===void 0,M=W||X>.001?o.reflection:void 0;if(t&&o.reflection&&!M){const l=ie.get(e);l&&(l.due=!0)}let _,dt=!1,Ee,He=-1;if(M){let l=ie.get(e);l||(xt(),ie.set(e,l={pic:{tex:null,w:0,h:0},was:{tex:null,w:0,h:0},next:{tex:null,w:0,h:0},since:0,over:0,even:!1,dx:0,dy:0,glance:null,w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1})),Ee=l;const z=l,H=v(M.height*y.reach,W?84:y.reachMin,Math.max(y.reachMin,y.reachMax,W?84:0)),V=Math.max(2,Math.ceil((o.width+2*H)*te)),se=Math.max(2,Math.ceil((o.height+2*H)*te)),re=performance.now();if((t||M.live&&s||l.w!==V||l.h!==se||l.reach!==H)&&(l.due=!0),!(l.due&&l.w&&e.around==="moving"&&!M.live)){if(l.due&&l.w&&Ze&&!M.live&&re-l.at<Pa)l.busy=!0;else if(l.due&&l.w&&re-l.at<bt)l.timer||(l.timer=window.setTimeout(()=>{z.timer=0,ie.get(e)===z&&(e.repaint=!0,C())},bt-(re-l.at)));else if(l.due){l.due=!1,(de.canvas.width!==V||de.canvas.height!==se)&&(de.canvas.width=V,de.canvas.height=se);const U=de.ctx;U.setTransform(1,0,0,1,0,0),U.clearRect(0,0,V,se),U.setTransform(te,0,0,te,H*te,H*te),M.paint(U,H),_=l,l.since&&re-l.since>=l.over&&Qe(l);const ba=Math.max(0,M.live?Math.min(y.fade,bt):y.fade),wa=l.pic.tex!==null&&l.w===V&&l.h===se&&l.reach===H,At=ba>0?Ra(de.canvas):null;wa&&At&&l.glance&&La(At,l.glance)&&xt()?(dt=!0,l.since=re,l.over=ba,l.even=!!M.live,l.dx=(o.left-l.left)*te/V,l.dy=-(o.top-l.top)*te/se):wa||(l.since=0),l.glance=At,l.w=V,l.h=se,l.at=re,l.left=o.left,l.top=o.top,l.reach=H,pt.push(l),x=!1}}if(l.since){x=!1;const U=(re-l.since)/l.over;He=U>=1?1:l.even?U:.5-.5*Math.cos(Math.PI*U),U<1&&Je.add(e)}c("uAroundBox",(l.left-o.left-l.reach)/u,(l.top-o.top-l.reach)/u,l.w/te/u,l.h/te/u),c("uAroundScale",te*u),c("uReach",H/u)}else c("uAroundBox",0,0,1,1),c("uAroundScale",1),c("uReach",0);c("uTextured",m?1:0),c("uRefract",m?.refract??0),c("uMag",m?.magnify??0),c("uDisp",m?.dispersion??0),c("uBlurCenter",m?.blurCenter??0),c("uBlurEdge",m?.blurEdge??0),c("uBlurShift",Math.log2(Math.max(u*g/2.27,.001))),c("uFrost",m?.frost??0),c("uBackSkip",k),c("uFrostBlur",Math.max(0,m?.blur??0)/u),c("uFrostMix",v(m?.blurMix??1));const Ge=Math.max(0,m?.radial??0);c("uRadial",Ge*window.innerWidth/u,Ge*window.innerHeight/u);const q=m?.bezel&&m.bezel.depth>0?m.bezel:void 0;c("uBezel",q?q.depth/u:0,q?q.bend/u:0,q?v(q.zoom??1,.25,8):1,q?Math.max(0,q.split??0):0),c("uBezelShine",q?v(q.shine??0):0);const T=o.face;if(T||m?.tab||o.frame){const l=o.frame;c("uFrame",l?.shine??0,l?.sheen??0,l?.hairline??0,l?.hairlineCap??0),c("uFrameOn",v(l?.body??0),l?1:0),c("uTab",m?.tab?.lift??0,m?.tab?.size??0,m?.tab?.zoom??1,m?.tab?.dark?1:0),c("uFace",T?.lift??0,T?.gain??0,T?.curve??0,T?.saturation??0),c("uFaceBend",T?.bezel??0,T?.pull??0,v(T?.dim??0),T?.gamma??1),c("uFaceLight",T?.shine??0,T?.sheen??0,T?.hairline??0,T?.hairlineCap??0),c("uFaceMore",v(T?.share??1),Math.max(0,T?.frost??m?.blur??0)/u,Math.max(1,T?.spread??3)/u);const z=T?.tint;c("uFaceTint",z?.color[0]??0,z?.color[1]??0,z?.color[2]??0,v(z?.alpha??0)),c("uFaceMade",T?.split??0,T?.squircle?1:v(l?.body??0)),c("uFaceAim",T?.kitLight!==void 0?-1:(T?.follow??0)*Mt(o).mix),c("uFaceCast",T?.shadow.y??0,T?.shadow.sigma??1,T?.shadow.alpha??0,m?.tab?.px??1)}c("uCssPx",1/u),c("uSize",b,f),c("uRoom",Math.max(0,o.room?.x??0)*g,Math.max(0,o.room?.top??0)*g),c("uUnit",u*g),c("uDevicePx",1/(u*g)),c("uCenter",o.cx/u,o.cy/u),c("uHalf",Math.max(o.hx/u,.5),Math.max(o.hy/u,.5));const O=Math.max(0,Math.min(o.radius,o.hx-.5,o.hy-.5)/u);c("uRadius",O);const Le=m?q?q.depth/u:o.band??0:0;c("uBand",Le);const ge=l=>Math.min(Math.max(l,Le),Math.max(0,(Math.min(o.hx,o.hy)-.5)/u));c("uFieldRadius",ge(O));const[We,ua,ca,ha]=o.corners?o.corners.map(l=>Math.max(0,Math.min(l,o.hx-.5,o.hy-.5)/u)):[O,O,O,O];c("uCorners",We,ua,ca,ha),c("uFieldCorners",ge(We),ge(ua),ge(ca),ge(ha)),c("uBodyX",o.bodyX/u),c("uDrop",(o.droplet?.x??0)/u,(o.droplet?.r??0)/u,(o.droplet?.k??0)/u);const Ae=o.droplets,da=Ae?Math.min(Ma.length,Ae.length):0;c("uDropCount",da);for(let l=0;l<da;l++)c(Ma[l],Ae[l].x/u,Ae[l].y/u,Ae[l].r/u,Ae[l].k/u);const I=o.blob;c("uBlob",(I?.x??0)/u,(I?.y??0)/u,(I?.hx??0)/u,(I?.hy??0)/u),c("uBlobShape",(I?.r??0)/u,(I?.k??0)/u),c("uBlobNeck",(I?.neck?.x??0)/u,(I?.neck?.w??0)/u),c("uBlobFade",I?.fade?.amount??0,I?.fade?.reach??.5);const ce=I?.material;c("uBlobMat",v(ce?.frost??0),Math.max(0,ce?.blur??0)/u,Math.max(.05,ce?.bendCurve??1.6),.35*Math.max(.05,ce?.bendDepth??1)),c("uBlobLine",Math.max(0,ce?.borderWidth??0)/u,v(ce?.borderAlpha??0),ce?1:0,v(ce?.borderShade??1));const Ct=ce?.color??o.color;c("uBlobLook",Ct[0],Ct[1],Ct[2],Math.max(0,ce?.saturation??o.tune?.saturation??1)),c("uBevel",Math.max(o.bevel,2));const Z=o.tune??{};c("uRim",.55*o.strength*(Z.rim??1)),c("uCaustic",.08*o.strength*(Z.caustic??1)),c("uInner",.1*o.strength*(Z.inner??1)),c("uTopRefl",.3*o.strength*(Z.reflection??1)),c("uTopBase",.02*o.strength*(Z.reflection??1)),c("uRimWidth",Math.max(.05,Z.rimWidth??1)),c("uFresnel",.02*(Z.fresnel??1));const fa=o.reflection?v(o.reflection.height*y.reach,y.reachMin,Math.max(y.reachMin,y.reachMax)):0,eo=Math.max(.01,y.depth)*Math.max(1,Math.min(o.hx,o.hy,fa||1/0))/u;c("uMirror",v(y.line)*X,y.band*X,eo,v(y.dim)),c("uSoft",Math.max(0,y.soft)*fa/u);const Bt=Math.max(y.near+y.mid+y.far,.001);c("uSeen",y.near/Bt,y.mid/Bt,y.far/Bt,Math.max(0,y.gain)),c("uBounce",Math.max(0,y.bounce),v(y.tint)*N),c("uFall",Math.max(.05,y.fall)),c("uUnder",Math.max(0,y.under),Math.max(y.under+.001,y.underFull)),c("uBendCurve",Math.max(.05,Z.bendCurve??1.6)),c("uEdgeBand",.35*Math.max(.05,Z.bendDepth??1)),c("uSaturation",Math.max(0,Z.saturation??1)),c("uFrostEdge",Math.max(.05,Z.frostEdge??1)),c("uShadow",o.shadow*o.strength),c("uShadowSoft",o.shadowSoftness),c("uShadowOffset",o.shadowOffset),c("uShadowFlush",o.shadowFlush?1:0),c("uSurface",...o.surface),c("uColor",...o.color),c("uEdgeClear",o.edgeClear),c("uBorder",...o.border??o.color);const Rt=o.outline&&o.outline.alpha>0?Math.max(0,o.outline.width):0;c("uBorderWidth",o.border?(Math.max(0,o.borderWidth??1)+Rt)/u:0),c("uOutline",...o.outline?.color??o.color,Rt?v(o.outline.alpha):0),c("uOutlineWidth",Rt/u),c("uBorderAlpha",v(o.borderAlpha??1));const{aim:ma,mix:to}=Mt(o);c("uLightDir",Math.cos(ma),Math.sin(ma)),c("uLightMix",to);const pe=o.glow??Yt(e);c("uGlow",(pe?.x??0)/u,(pe?.y??0)/u,(pe?.r??0)/u,Math.max(0,pe?.amount??0)),c("uGlowHalo",pe?.halo?pe.halo.around==="blob"&&I?2:1:0,v(pe?.halo?.amount??0)),c("uGlowBlob",v(pe?.blob??1));let E=oe.get(e);const Fe=o.lightOf&&o.lightOf!==e?oe.get(o.lightOf):void 0;if(Fe)E={...Fe,x:Fe.x+Fe.sx-Fe.bodyX-o.screenX,y:Fe.y+Fe.sy-o.screenY};else if(o.pointerLight!==!1){if(!E){const z=K(e);E={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!z&&getComputedStyle(z).pointerEvents==="none",sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},oe.set(e,E)}E.sx=o.screenX+o.bodyX,E.sy=o.screenY,E.hx=o.hx,E.hy=o.hy,E.bodyX=o.bodyX,E.blob=I?{x:I.x,y:I.y,hx:I.hx,hy:I.hy}:null;const l=E.press||P.id!==-1&&Wt(e,E)&&Ia(e);l!==E.press&&(yt=!0,l&&(E.x=P.x-o.screenX,E.y=P.y-o.screenY,E.onBlob=Gt(E)&&(Math.abs(P.x-E.sx)>E.hx||Math.abs(P.y-E.sy)>E.hy))),E.press=l}const qe=E?Kt(E,o):null;qe?c("uLight",qe[0]/u,qe[1]/u,qe[2]/u,qe[3]):c("uLight",0,0,1,0);const ye=e.button===!0&&Me.on?ve.get(e):void 0,ft=ye?Math.min(rt,ye.length/Re):0;c("uNearCount",ft),ft&&c("uNearFade",Math.max(.01,Me.lightFade));for(let l=0;l<ft;l++){const z=Jt[l];for(let H=0;H<z.length;H++){const V=l*Re+H*4;c(z[H],ye[V],ye[V+1],ye[V+2],ye[V+3])}c(qa[l],ye[l*Re+Re-2],ye[l*Re+Re-1])}if(x&&h.sent.length===fe.length&&fe.every((l,z)=>l===h.sent[z]))return;h.sent=fe.slice(),(p.width<b||p.height<f)&&(p.width=Math.max(p.width,b),p.height=Math.max(p.height,f)),a.viewport(0,0,b,f),a.activeTexture(a.TEXTURE0),w&&B?w.held=Se(w.back,B.back.canvas,!0,L):a.bindTexture(a.TEXTURE_2D,w?.back.tex??Ue.back),a.activeTexture(a.TEXTURE1),w&&B?.front&&R?Se(w.front,B.front.canvas,!1):a.bindTexture(a.TEXTURE_2D,R&&w?.front.tex||Ue.front),_&&dt?([_.pic,_.was]=[_.was,_.pic],a.activeTexture(a.TEXTURE5),Se(_.next,de.canvas,!0)):_&&(a.activeTexture(_.since?a.TEXTURE5:a.TEXTURE2),Se(_.since?_.next:_.pic,de.canvas,!0)),Ee?.since&&(He>=1?Qe(Ee):Aa(Ee,He,b,f)),a.activeTexture(a.TEXTURE2),a.bindTexture(a.TEXTURE_2D,Ee?.pic.tex||Ue.back);const Lt=T||m?.tab||o.frame?Ua():tt;j!==Lt&&(j=Lt,a.useProgram(Lt.program)),Oa();const ga=m&&!I?.material?Math.max(0,m.blur??0)*Math.min(1,Math.max(.05,Z.frostEdge??1))*g:0,xe=ga>=et.sigma&&4*o.hx*o.hy*g*g>=et.area?Math.min(et.most,Math.floor(ga/et.texel)):0,pa=xe>=2?Math.ceil(b/xe)+1:0,xa=xe>=2?Math.ceil(f/xe)+1:0;if(xe>=2&&za(pa,xa)){const l=1/(xe*A.w),z=1/(xe*A.h);a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,Ue.front),a.bindFramebuffer(a.FRAMEBUFFER,A.fbo),a.invalidateFramebuffer(a.FRAMEBUFFER,[a.COLOR_ATTACHMENT0]),a.viewport(0,0,pa,xa),a.uniform4f(j.frostPassAt,1,xe,l,z),a.drawArrays(a.TRIANGLES,0,3),a.bindFramebuffer(a.FRAMEBUFFER,null),a.viewport(0,0,b,f),a.bindTexture(a.TEXTURE_2D,A.tex),a.uniform4f(j.frostPassAt,2,xe,l,z),j.frostPassHeld=2}else j.frostPassHeld&&(a.uniform4f(j.frostPassAt,0,1,0,0),j.frostPassHeld=0);const Y=Qa(o,g,b,f,ft,!!pe?.halo);Y&&(a.enable(a.SCISSOR_TEST),a.scissor(Y.x,f-Y.y-Y.h,Y.w,Y.h)),a.drawArrays(a.TRIANGLES,0,3),e.ctx.clearRect(0,0,b,f),Y?(a.disable(a.SCISSOR_TEST),e.ctx.drawImage(p,Y.x,p.height-f+Y.y,Y.w,Y.h,Y.x,Y.y,Y.w,Y.h)):e.ctx.drawImage(p,0,p.height-f,b,f,0,0,b,f),e.drawn?.()},Ie=new Set,Zt=e=>{let t=!1;for(const s of[...Ie])s(e)?t=!0:Ie.delete(s);return t};let it=!1,lt=0;const ea=e=>{const t=lt?Math.min((e-lt)/1e3,.03333333333333333):.016666666666666666;lt=e,it=Zt(t),it?requestAnimationFrame(ea):lt=0},ta=()=>{it||!Ie.size||(it=!0,requestAnimationFrame(ea))};let ut=0,ct=0;const Za=e=>{if(ut=0,at)return;const t=ct?Math.min((e-ct)/1e3,1/30):1/60;ct=e;const s=Ht.matches,r=F.active&&!s?1:0,i=F.mix;F.mix+=(r-F.mix)*Math.min(1,t*6),Math.abs(F.mix-r)<.002&&(F.mix=r);const n=F.moved||F.mix!==i;F.moved=!1;let o=F.mix!==r;Ze=Ot||o,Zt(t)&&(o=Ze=!0);const h=[];let d=!1,g=!1,b=nt;nt=!1;for(const f of le){const u=f.step(t,s),m=Wa(f,t,s),x=u||m,w=Ha(f,t,s),B=Ga(f,t,s),R=w||B;(x||R)&&(o=Ze=!0);const k=f.button===!0;k&&f.visible!==St.has(f)&&(b=!0);let L=Je.delete(f);if(!f.visible)continue;const N=f.repaint===!0;if(f.around==="changed"){const X=ie.get(f);X&&d?g=!0:(f.around=void 0,X&&(d=L=X.due=!0))}if(x||R||f.dirty||N||n||L){const X=!(x||R||f.dirty||N||n),W=f.dirty;f.dirty=!1,f.repaint=!1;const M=!(x||R||W||N);k?h.push({v:f,refresh:W,repaint:x||W||N,kept:X,lightOnly:M}):Et(f,W,x||W||N,void 0,X,M)}}if(h.length||b){const f=new Map;for(const x of h)f.set(x.v,x.v.lens(x.refresh));const{changed:u,regrouped:m}=Va(f);for(const x of h)Et(x.v,x.refresh,x.repaint||m.has(x.v),f.get(x.v),x.kept,x.lightOnly&&!u.has(x.v)&&!m.has(x.v));for(const x of u)x.visible&&!h.some(w=>w.v===x)&&Et(x,!1,m.has(x),f.get(x))}if(yt&&(o=!0),yt=!1,o)for(const f of pt)f.busy=!0;if(pt.length=0,Ot=o,o)C();else{ut||(ct=0);let f=!1;for(const[u,m]of ie)m.busy&&(m.busy=!1,m.due=!0,m.at=0,u.repaint=!0,f=!0);f&&C()}(Je.size||g)&&C()},C=()=>{!ut&&!at&&(ut=requestAnimationFrame(Za))},ht=()=>{for(const e of le)e.dirty=!0;C()},aa=120,J={at:0,timer:0,boxes:new Set,beside:new Set},oa=()=>{const e=aa-(performance.now()-J.at);if(e>1){J.timer=window.setTimeout(oa,e);return}J.timer=0,J.boxes.clear();let t=!1;for(const s of J.beside)le.has(s)&&(s.around="changed",t=!0);J.beside.clear(),t&&C()};window.addEventListener("scroll",e=>{const t=e.target instanceof Element?e.target:null;if(!(!t||!ie.size)){if(!J.boxes.has(t)){J.boxes.add(t);let s;for(const[r,i]of ie){if(!r.visible||!i.w||J.beside.has(r)||t.contains(r.canvas))continue;s??=t.getBoundingClientRect();const n=r.canvas.getBoundingClientRect();s.right>n.left-i.reach&&s.left<n.right+i.reach&&s.bottom>n.top-i.reach&&s.top<n.bottom+i.reach&&(J.beside.add(r),r.around="moving")}}J.at=e.timeStamp,J.timer||(J.timer=window.setTimeout(oa,aa))}},{passive:!0,capture:!0}),window.addEventListener("pointermove",e=>{e.pointerType==="mouse"&&(F.x=e.clientX,F.y=e.clientY,F.active=!0,F.moved=!0,C())},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{F.active=!1,F.moved=!0,C()}),window.addEventListener("pointerdown",e=>{if(e.button!==0||Ht.matches||!(e.target instanceof Node)||Pt.has(e))return;let t=null,s=null;for(const n of le){const o=K(n);if(!(n.pull!==!0||!o||!o.contains(e.target)||o.matches(':disabled, [data-disabled], [aria-disabled="true"]'))){if(ue.get(n)?.by)return;(!s||s.contains(o))&&(t=n,s=o)}}if(!t||!s)return;const r=$t(t);if(!r.moved){const n=getComputedStyle(s).translate;r.own=!n||n==="none"?null:n.split(" ")}const i=jt(s,r);r.by={id:e.pointerId,x:e.clientX,y:e.clientY,nowX:e.clientX,nowY:e.clientY,cx:i.x,cy:i.y,lastX:i.x,lastY:i.y,size:Math.max(s.offsetWidth,s.offsetHeight)},r.driftX=r.driftY=0,t.held=!0,C()},{passive:!0,capture:!0}),window.addEventListener("pointermove",e=>{for(const t of ue.values())t.by?.id===e.pointerId&&(t.by.nowX=e.clientX,t.by.nowY=e.clientY,C())},{passive:!0,capture:!0});const sa=e=>{for(const[t,s]of ue)s.by?.id===e.pointerId&&(Vt(t,s),C())};window.addEventListener("pointerup",sa,{passive:!0,capture:!0}),window.addEventListener("pointercancel",sa,{passive:!0,capture:!0});const Ft=()=>{F.moved=!0,C()};window.addEventListener("pointermove",e=>{e.pointerId===P.id&&(P.x=e.clientX,P.y=e.clientY,P.over=e.target,Ft())},{passive:!0,capture:!0}),window.addEventListener("pointerdown",e=>{e.button!==0||Pt.has(e)||(P.x=e.clientX,P.y=e.clientY,P.over=e.target,P.id=e.pointerId,Ft())},{passive:!0,capture:!0});const ra=e=>{if(e.pointerId===P.id){P.id=-1;for(const t of oe.values())t.press=!1;Ft()}};window.addEventListener("pointerup",ra,{passive:!0,capture:!0}),window.addEventListener("pointercancel",ra,{passive:!0,capture:!0}),window.addEventListener("pointerdown",e=>{if(e.button!==0||Pt.has(e)||!(e.target instanceof Node))return;const t=e.target instanceof Element?e.target.closest(qt):null,s=t&&!t.matches('[data-disabled], [aria-disabled="true"]')?t:null;let r=null,i=null;for(const o of le){const h=K(o);!h||h.matches(':disabled, [data-disabled], [aria-disabled="true"]')||(o.button===!0||!!o.flash?!(o.pressArea??h).contains(e.target):!s||o.choices===!1||!o.visible||!h.contains(s))||(!i||i.contains(h))&&(r=o,i=h)}const n=r&&Xe(r,e.clientX,e.clientY,r.button===!0||r.flash?void 0:s??void 0);n&&(n.by=e.pointerId)},{passive:!0,capture:!0});const na=e=>{for(const t of me.values())t.by===e.pointerId&&(t.by=-1,C())};window.addEventListener("pointerup",na,{passive:!0,capture:!0}),window.addEventListener("pointercancel",na,{passive:!0,capture:!0});const ia=e=>{if(e.key!==" "&&e.key!=="Enter")return;const t=e.type==="keydown";if(t&&e.repeat)return;if(!t){for(const h of me.values())h.key=!1;return C()}const s=document.activeElement;if(!s)return;const r=s.closest(qt),i=r&&!r.matches('[data-disabled], [aria-disabled="true"]')?r:null;let n=null,o=null;for(const h of le){const d=K(h);if(!(!d||d.matches(':disabled, [data-disabled], [aria-disabled="true"]')))if(h.button===!0){if(!s.contains(h.canvas))continue;const g=Xe(h);g&&(g.key=!0)}else i&&h.choices!==!1&&h.visible&&d.contains(i)&&(!o||o.contains(d))&&(n=h,o=d)}if(n&&i){const h=i.getBoundingClientRect(),d=Xe(n,h.left+h.width/2,h.top+h.height/2,i);d&&(d.key=!0)}C()};window.addEventListener("keydown",ia,!0),window.addEventListener("keyup",ia,!0),window.addEventListener("focusout",()=>{for(const e of me.values())e.key=!1;C()},!0);const la=e=>{if(e.key!==" "&&e.key!=="Enter")return;const t=e.type==="keydown";if(t&&e.repeat)return;const s=document.activeElement;for(const[r,i]of oe){const n=t&&!i.free&&!!s&&s.contains(r.canvas);n&&!i.key&&!i.press&&(i.x=i.bodyX,i.y=0),i.key=n}C()};return window.addEventListener("keydown",la,!0),window.addEventListener("keyup",la,!0),window.addEventListener("focusout",()=>{for(const e of oe.values())e.key=!1;C()},!0),new MutationObserver(ht).observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme","style"]}),new MutationObserver(ht).observe(document.body,{attributes:!0,attributeFilter:["data-theme"],subtree:!0}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",ht),window.addEventListener("resize",ht,{passive:!0}),p.addEventListener("webglcontextlost",()=>{at=!0;for(const e of le)e.lost(),e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height);for(const[e,t]of ue){const s=K(e);e.held=!1,s&&t.moved&&(s.style.translate=""),s&&t.scaled&&(s.style.scale="")}ue.clear(),ta(),gt=void 0}),{prepare:_t,add:e=>{le.add(e),nt=!0,C()},remove:e=>{le.delete(e),oe.delete(e),me.delete(e),e.button===!0&&(nt=!0,C()),ve.delete(e),St.delete(e),e.near=void 0;const t=ue.get(e);if(t){ue.delete(e),e.held=!1;const i=K(e);i&&t.moved&&(i.style.translate=""),i&&t.scaled&&(i.style.scale="")}const s=ie.get(e);s&&(ie.delete(e),Je.delete(e),clearTimeout(s.timer),a.deleteTexture(s.pic.tex),a.deleteTexture(s.was.tex),a.deleteTexture(s.next.tex));const r=Ke.get(e);r&&(Ke.delete(e),a.deleteTexture(r.back.tex),a.deleteTexture(r.front.tex))},wake:C,light:(e,t)=>{e.button===!0||t?.press?Xe(e,void 0,void 0,void 0,t?.on,t?.press===!0&&e.button!==!0,t?.brief):Xe(e,void 0,void 0,t?.on??K(e)??void 0,void 0,!1,t?.brief)},lit:e=>(me.get(e)?.glow.x??0)>.004||(oe.get(e)?.glow.x??0)>.004,drive:e=>(Ie.add(e),at?ta():C(),()=>{Ie.delete(e)}),resolveColor:_a}}let gt;function wo(){return typeof window>"u"?null:(gt===void 0&&(gt=uo()),gt)}export{ho as B,no as D,Pt as H,he as L,D as P,co as S,go as T,Ye as a,mt as b,v as c,oo as d,wo as g,je as l,po as m,fo as o,xo as r,bo as s,mo as t};
