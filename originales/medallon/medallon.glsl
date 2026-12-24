#version 300 es
precision highp float;
// El medallón del macho cabrío: la escultura. El nombre no va aquí, se graba después en la franja (lib/medallon.ts).
uniform vec2 uRes; uniform float uZoom; uniform vec2 uCentro; uniform float uGiro, uOjos; out vec4 sale;

const float AGRANDA = 1.13;

float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
vec2 gira(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x + s * p.y, -s * p.x + c * p.y); }
float cap(vec3 p, vec3 a, vec3 b, float ra, float rb) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - mix(ra, rb, h); }
float eli(vec3 p, vec3 r) { float a = length(p / r), b = length(p / (r * r)); return a * (a - 1.) / b; }
float toro(vec3 p, float R, float r) { return length(vec2(length(p.xy) - R, p.z)) - r; }

// 0 oro del disco, 1 cabra, 2 cuernos, 3 ojo, 4 pupila
vec2 u(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

float disco(vec3 p) {
  float r = length(p.xy);
  float cara = .050 - .030 * smoothstep(.945, .925, r) + .012 * smoothstep(.715, .700, r) - .050 * smoothstep(.70, .0, r) * .6; // franja hundida, centro cóncavo
  float d = max(abs(p.z) - cara, r - .985);
  d = smax(abs(p.z) - cara, r - .985, .03) * .8;
  d = smin(d, toro(p - vec3(0., 0., .035), .955, .040), .02);
  d = smin(d, toro(p - vec3(0., 0., .040), .705, .016), .01);
  // bolitas por fuera
  float a = atan(p.y, p.x), n = 72., s = 6.2831853 / n; a = mod(a + s * .5, s) - s * .5;
  d = smin(d, length(vec3(r * cos(a) - .955, r * sin(a), p.z - .066)) - .026, .008);
  // estrella de cabeza
  float e = 9.;
  for (int i = 0; i < 5; i++) {
    float t = 3.14159265 + float(i) * 2.51327412, w = t + 2.51327412;
    vec3 A = vec3(sin(t), cos(t), 0.) * .672, B = vec3(sin(w), cos(w), 0.) * .672;
    e = min(e, cap(p, A + vec3(0., 0., .042), B + vec3(0., 0., .042), .018, .018));
  }
  return smin(d, e, .012);
}
float argolla(vec3 p) {
  float d = toro(p - vec3(0., 1.055, 0.), .075, .026);
  for (int i = 0; i < 4; i++) {
    vec3 q = p - vec3(0., 1.165 + float(i) * .115, 0.); q.xz = gira(q.xz, i % 2 == 0 ? 1.15 : .35);
    q.y -= clamp(q.y, -.026, .026); d = min(d, toro(q, .044, .0165));
  }
  return d;
}
vec2 cabra(vec3 p) {
  p.xy /= AGRANDA; vec3 o = p; p.x = abs(p.x); p.y -= .015;
  float d = eli(p - vec3(0., .10, .08), vec3(.165, .165, .125));               // cráneo
  d = smin(d, cap(p, vec3(0., .06, .135), vec3(0., -.245, .165), .108, .066), .07); // hocico
  d = smin(d, eli(p - vec3(0., -.262, .185), vec3(.080, .050, .052)), .035);    // nariz
  d = smin(d, eli(p - vec3(.105, -.02, .10), vec3(.060, .10, .065)), .05);      // cachetes
  d = smin(d, cap(p, vec3(.045, .150, .195), vec3(.165, .105, .140), .026, .020), .03); // cejas, enojadas
  d = smin(d, cap(p, vec3(0., .16, .185), vec3(0., -.17, .218), .016, .020), .035); // tabique
  d = smax(d, -(length((p - vec3(.108, .055, .185)) * vec3(1., 1.25, 1.)) - .044), .018); // cuenca
  d = smax(d, -eli(p - vec3(.036, -.262, .236), vec3(.019, .011, .022)), .012); // hoyos de la nariz
  d = smin(d, eli(p - vec3(0., -.345, .150), vec3(.056, .042, .050)), .022);    // quijada
  d = smax(d, -cap(p, vec3(0., -.312, .222), vec3(.060, -.300, .185), .0075, .005), .010); // boca
  // barbas
  float b = cap(p, vec3(.0, -.36, .15), vec3(0. + .010 * sin(o.y * 40.), -.600, .10), .036, .006);
  b = smin(b, cap(p, vec3(.028, -.35, .14), vec3(.052 + .010 * sin(o.y * 34.), -.520, .09), .028, .005), .012);
  b = smin(b, cap(p, vec3(.052, -.31, .12), vec3(.095 + .008 * sin(o.y * 38.), -.425, .08), .022, .005), .012);
  d = smin(d, b, .025);
  // orejas caídas
  vec3 q = p - vec3(.165, .105, .085); q.xy = gira(q.xy, -.26);
  float w = .066 * smoothstep(-.03, .10, q.x) * smoothstep(.355, .10, q.x) + .004;
  float ore = max(length(vec2(q.y / w, (q.z) / .036)) - 1., 0.) * .030 + min(length(vec2(q.y / w, q.z / .036)) - 1., 0.) * .03;
  ore = max(ore, max(-q.x - .02, q.x - .345));
  ore = smax(ore, -(length(vec2(q.y * 1.15, q.z - .042)) - .024 * smoothstep(.02, .12, q.x) * smoothstep(.33, .18, q.x)), .010);
  d = smin(d, ore * .8, .02);
  // mechón
  d = smin(d, cap(p, vec3(0., .235, .155), vec3(.012 + .006 * sin(o.y * 50.), .095, .215), .030, .005), .015);
  d = smin(d, cap(p, vec3(.026, .235, .150), vec3(.048, .135, .200), .024, .005), .012);
  vec2 r = vec2(d, 1.);
  // cuernos: curva con anillos
  vec3 A = vec3(.072, .205, .105), B = vec3(.150, .560, .150), C = vec3(.415, .505, .075);
  float m = 9., tm = 0.; vec3 ant = A;
  for (int i = 1; i <= 12; i++) {
    float t = float(i) / 12.; vec3 s = mix(mix(A, B, t), mix(B, C, t), t), pa = p - ant, ba = s - ant;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.), tt = (float(i) - 1. + h) / 12.;
    float D = length(pa - ba * h) - mix(.064, .010, pow(tt, .9));
    if (D < m) { m = D; tm = tt; } ant = s;
  }
  m -= .0062 * sin(tm * 78.) * smoothstep(.98, .5, tm);
  r = u(r, vec2(m * .8, 2.));
  vec3 g = p - vec3(.108, .055, .150);
  r = u(r, vec2(length(g) - .040, 3.));
  return r;
}
vec2 mapa(vec3 p) {
  p.xz = gira(p.xz, uGiro);
  vec2 r = vec2(min(disco(p), argolla(p)), 0.);
  if (length(p.xy) < .75) r = u(r, cabra(p));
  return r;
}
vec3 normal(vec3 p) { vec2 e = vec2(.0012, 0.); return normalize(vec3(mapa(p + e.xyy).x - mapa(p - e.xyy).x, mapa(p + e.yxy).x - mapa(p - e.yxy).x, mapa(p + e.yyx).x - mapa(p - e.yyx).x)); }
float sombra(vec3 p, vec3 l) { float r = 1., t = .015; for (int i = 0; i < 40; i++) { float h = mapa(p + l * t).x; r = min(r, 8. * h / t); t += clamp(h, .008, .06); if (r < .01 || t > .9) break; } return clamp(r, 0., 1.); }
float hueco(vec3 p, vec3 n) { float o = 0., k = 1.; for (int i = 1; i <= 5; i++) { float h = .011 * float(i * i) * .6; o += (h - mapa(p + n * h).x) * k; k *= .72; } return clamp(1. - 5.2 * o, 0., 1.); }
// el cuarto que se refleja en el oro: oscuro, con una ventana arriba y un piso tibio
vec3 cuarto(vec3 r) {
  vec3 c = mix(vec3(.10, .055, .018), vec3(.34, .22, .09), smoothstep(-.6, .9, r.y));
  c += vec3(1.25, 1.05, .70) * smoothstep(.34, .02, length(r.xy - vec2(-.42, .55)));
  c += vec3(.55, .42, .22) * smoothstep(.26, .0, abs(r.x - .62)) * smoothstep(-.7, .3, r.y);
  c += vec3(.20, .30, .28) * smoothstep(-.35, -.95, r.y); // el verde de unkoworld, por abajo
  return c;
}
vec4 rayo(vec2 xy) {
  vec3 p = vec3(xy, 1.2); vec2 h; bool dio = false;
  for (int i = 0; i < 170; i++) { h = mapa(p); if (h.x < .0006) { dio = true; break; } p.z -= h.x * .75; if (p.z < -1.2) break; }
  if (!dio) return vec4(0.);
  vec3 n = normal(p), v = vec3(0., 0., 1.), l = normalize(vec3(-.50, .72, .62));
  float dif = max(dot(n, l), 0.), s = sombra(p + n * .004, l), ao = hueco(p, n);
  vec3 q = p; q.xz = gira(q.xz, uGiro);
  float R = length(q.xy);
  vec3 oro = vec3(1., .74, .28), col;
  if (h.y == 3.) {
    vec3 g = vec3(abs(q.x) / AGRANDA, q.y / AGRANDA - .015, q.z) - vec3(.108, .055, .150);
    float pup = smoothstep(.0065, .0035, max(abs(g.y) - .0045, abs(g.x) - .020) );
    vec3 dorm = oro * (.10 + .5 * dif * s);
    vec3 vivo = mix(vec3(1.35, .16, .05), vec3(.03, 0., 0.), pup) * (.75 + .5 * dif);
    col = mix(dorm, vivo, uOjos);
  } else {
    float viejo = mix(.16, 1., pow(ao, 1.25));                       // lo hondo está negro de viejo
    if (h.y == 0. && R < .69) viejo *= mix(.42, 1.25, smoothstep(.044, .056, q.z)); // el fondo no brilla: que resalte la cabra
    if (h.y == 0. && R > .72 && R < .915) viejo *= .26;              // la franja del nombre, tampoco
    col = oro * (.10 + .80 * dif * mix(.18, 1., s)) * viejo;
    col += oro * cuarto(reflect(-v, n)) * .85 * viejo * mix(.45, 1., s);
    col += vec3(1., .93, .72) * pow(max(dot(n, normalize(l + v)), 0.), 60.) * .9 * s * viejo;
    if (h.y == 1. || h.y == 2.) { // el resplandor de los ojos en la cara
      float d = length(vec3(abs(q.x) - .122, q.y - .080, (q.z - .19) * .7));
      col += vec3(1., .10, .03) * exp(-d * d / .0040) * .55 * uOjos;
    }
  }
  col = col / (1. + .28 * col); col = pow(clamp(col, 0., 1.), vec3(.86));
  return vec4(col, 1.);
}
void main() {
  vec4 c = vec4(0.); const int A = 4;
  for (int i = 0; i < A; i++) for (int j = 0; j < A; j++) {
    vec2 f = gl_FragCoord.xy + (vec2(i, j) + .5) / float(A) - .5;
    c += rayo((f - uRes * .5) / uZoom + uCentro);
  }
  c /= float(A * A); sale = vec4(c.a > 0. ? c.rgb / c.a : vec3(0.), c.a);
}
