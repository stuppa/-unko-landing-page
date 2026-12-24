#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uZoom; uniform vec2 uCentro; out vec4 sale;

// medidas de la cruz (1 = casi medio travesaño)
const float ANCHO = 1.12, ARRIBA = 0.80, ABAJO = 1.55, GRUESO = 0.27;

float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
vec2 gira(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x + s * p.y, -s * p.x + c * p.y); }
float cap(vec3 p, vec3 a, vec3 b, float ra, float rb) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - mix(ra, rb, h); }
float eli(vec3 p, vec3 r) { float a = length(p / r), b = length(p / (r * r)); return a * (a - 1.) / b; }
float caja(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float caja2(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }

float plana(vec2 p) { return min(caja2(p, vec2(ANCHO, GRUESO)), caja2(p - vec2(0., (ARRIBA - ABAJO) * .5), vec2(GRUESO, (ARRIBA + ABAJO) * .5))); }
float cruz(vec3 p) {
  vec3 q = p + vec3(0., 0., .06);
  float d = min(caja(q, vec3(ANCHO, GRUESO, .14), .06), caja(q - vec3(0., (ARRIBA - ABAJO) * .5, 0.), vec3(GRUESO, (ARRIBA + ABAJO) * .5, .14), .06));
  float o = plana(p.xy) + .085; // la rayita que le da la vuelta por dentro
  return d + .012 * exp(-o * o / .00012);
}

// 1 piel, 2 pelo, 3 manta, 4 corona, 5 clavo
vec2 u(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

vec2 cabeza(vec3 p) {
  p -= vec3(-.055, .165, .275);
  p.xy = gira(p.xy, .36);          // caída hacia su hombro derecho
  p.yz = gira(p.yz, -.30);         // y viendo para abajo
  float d = eli(p - vec3(0., .012, 0.), vec3(.083, .098, .092));
  d = smin(d, eli(p - vec3(0., -.05, .022), vec3(.058, .075, .066)), .05); // quijada
  d = smin(d, eli(p - vec3(0., .028, .078), vec3(.058, .012, .018)), .02); // cejas
  for (float s = -1.; s < 2.; s += 2.) {
    d = smax(d, -(length(p - vec3(.031 * s, .004, .106)) - .024), .022);   // cuencas
    d = smin(d, eli(p - vec3(.030 * s, .0, .078), vec3(.017, .009, .009)), .008); // párpados cerrados
    d = smin(d, eli(p - vec3(.040 * s, -.026, .070), vec3(.020, .014, .016)), .02); // pómulos
  }
  d = smin(d, cap(p, vec3(0., .018, .086), vec3(0., -.026, .108), .008, .0125), .012); // nariz
  vec2 r = vec2(d, 1.);
  // barba partida y bigote
  float est = sin(p.x * 190. + sin(p.y * 40.) * 1.5) * .0035;
  float b = smin(cap(p, vec3(-.016, -.075, .062), vec3(-.013, -.150, .052), .036, .012), cap(p, vec3(.016, -.075, .062), vec3(.013, -.150, .052), .036, .012), .02);
  b = smin(b, eli(p - vec3(0., -.062, .040), vec3(.062, .046, .050)), .03);
  b = smin(b, min(cap(p, vec3(0., -.040, .098), vec3(-.034, -.056, .078), .009, .006), cap(p, vec3(0., -.040, .098), vec3(.034, -.056, .078), .009, .006)), .010);
  b = smax(b, -(eli(p - vec3(0., -.056, .104), vec3(.018, .005, .02))), .006); // boca
  r = u(r, vec2(b + est, 2.));
  // pelo: un casco y mechones que caen a los hombros
  float h = eli(p - vec3(0., .032, -.018), vec3(.098, .108, .098));
  h = smax(h, -(eli(p - vec3(0., -.020, .085), vec3(.064, .090, .075))), .02);
  float ond = sin(p.y * 46.) * .010;
  h = smin(h, cap(p, vec3(-.078, .02, .020), vec3(-.098 + ond, -.175, .030), .036, .020), .03);
  h = smin(h, cap(p, vec3(.078, .02, .020), vec3(.092 + ond, -.185, .020), .036, .020), .03);
  h = smin(h, cap(p, vec3(-.066, .0, .045), vec3(-.072 + ond, -.205, .055), .022, .010), .02);
  h = smin(h, cap(p, vec3(.066, .0, .045), vec3(.066 + ond, -.215, .050), .022, .010), .02);
  h += sin((p.x + ond) * 210. + p.y * 18.) * .0035;
  r = u(r, vec2(h * .85, 2.));
  // corona de espinas
  vec3 c = p - vec3(0., .052, .0); c.yz = gira(c.yz, .16);
  float a = atan(c.x, c.z);
  float rad = length(c.xz / vec2(1., 1.02)) - .100;
  float t = length(vec2(rad + sin(a * 9.) * .006, c.y + cos(a * 9.) * .007)) - .0085;
  t = min(t, length(vec2(rad - sin(a * 9. + 1.) * .006, c.y - cos(a * 9. + 1.) * .007)) - .0085);
  float n = 15., k = (floor(a / 6.2832 * n) + .5) / n * 6.2832; // espinas repetidas
  float alt = mod(floor(a / 6.2832 * n), 2.) * 2. - 1.;
  vec3 dir = normalize(vec3(sin(k), alt * .8 + .25, cos(k)));
  vec3 base = vec3(sin(k) * .102, 0., cos(k) * .102);
  t = min(t, cap(c, base, base + dir * .042, .006, .0012));
  return u(r, vec2(t * .8, 4.));
}

const vec3 C = vec3(0., .035, .08); // desde aquí se escala la figura
vec2 figura(vec3 p);
const float TAM = .93;
vec2 cristo(vec3 p) { vec2 r = figura((p - C) / TAM + C); return vec2(r.x * TAM, r.y); }
vec2 figura(vec3 p) {
  if (caja(p - vec3(0., -.45, .2), vec3(1., .95, .3), .05) > .12) return vec2(caja(p - vec3(0., -.45, .2), vec3(1., .95, .3), .05), 1.);
  // el torso se va un poco de lado, en S
  vec3 q = p; q.x -= .022 * sin((p.y + .1) * 4.2);
  float d = eli(q - vec3(0., -.165, .165), vec3(.185, .165, .105));
  d = smin(d, eli(q - vec3(0., -.385, .150), vec3(.128, .175, .080)), .10);
  d = smin(d, eli(q - vec3(0., -.555, .155), vec3(.150, .105, .090)), .07);
  for (float s = -1.; s < 2.; s += 2.) {
    d = smin(d, eli(q - vec3(.082 * s, -.125, .238), vec3(.082, .052, .036)), .030);       // pecho
    d = smin(d, cap(q, vec3(.05 * s, -.02, .20), vec3(.19 * s, -.045, .185), .030, .045), .05); // clavícula
  }
  d = smax(d, -eli(q - vec3(0., -.315, .275), vec3(.085, .095, .055)), .05);  // el hueco bajo las costillas
  float lado = smoothstep(.03, .10, abs(q.x)) * smoothstep(-.36, -.30, q.y) * smoothstep(-.14, -.20, q.y);
  d += lado * sin(q.y * 118. + abs(q.x) * 46.) * .0065;                        // costillas
  d = smax(d, -(length((q - vec3(0., -.435, .236)) * vec3(1., .8, 1.)) - .011), .012); // ombligo
  d = smin(d, cap(p, vec3(0., -.03, .18), vec3(-.035, .10, .235), .052, .048), .04); // cuello

  for (float s = -1.; s < 2.; s += 2.) { // brazos
    vec3 ho = vec3(.200 * s, -.062, .180), co = vec3(.500 * s, .018, .150), mu = vec3(.770 * s, .092, .125);
    d = smin(d, length((p - ho) * vec3(1., 1.05, 1.1)) - .058, .05);
    float b = cap(p, ho, co, .048, .037);
    b = smin(b, eli(p - mix(ho, co, .45) - vec3(0., .008, .012), vec3(.095, .042, .040)), .04);
    b = smin(b, cap(p, co, mu, .038, .024), .025);
    b = smin(b, eli(p - mix(co, mu, .25) - vec3(0., -.004, .006), vec3(.085, .040, .036)), .03);
    d = smin(d, b, .035);
    // mano abierta
    vec3 m = p - mu - vec3(.050 * s, .012, .0); m.x *= s;
    float h = eli(m, vec3(.048, .036, .017));
    for (float i = 0.; i < 4.; i++) {
      float y = .024 - i * .016;
      h = smin(h, cap(m, vec3(.032, y, .002), vec3(.092 - abs(i - 1.3) * .010, y * 1.25 + .004, .020 + i * .002), .0085, .0065), .008);
    }
    h = smin(h, cap(m, vec3(-.01, .026, .006), vec3(.036, .056, .022), .0095, .007), .012); // pulgar
    d = smin(d, h, .022);
  }

  // piernas: juntas, las rodillas hacia un lado
  vec3 cI = vec3(-.078, -.60, .165), cD = vec3(.080, -.60, .165);
  vec3 rI = vec3(-.012, -.900, .245), rD = vec3(.092, -.885, .235);
  vec3 tI = vec3(-.028, -1.165, .150), tD = vec3(.024, -1.150, .165);
  float pi = cap(p, cI, rI, .078, .052); pi = smin(pi, length(p - rI - vec3(0., 0., .012)) - .046, .03);
  pi = smin(pi, cap(p, rI, tI, .046, .029), .03); pi = smin(pi, eli(p - mix(rI, tI, .32) - vec3(-.010, 0., -.012), vec3(.042, .105, .044)), .03);
  float pd = cap(p, cD, rD, .078, .052); pd = smin(pd, length(p - rD - vec3(0., 0., .012)) - .046, .03);
  pd = smin(pd, cap(p, rD, tD, .046, .029), .03); pd = smin(pd, eli(p - mix(rD, tD, .32) - vec3(.012, 0., -.012), vec3(.042, .105, .044)), .03);
  // pies, uno sobre otro
  pi = smin(pi, cap(p, tI, vec3(-.030, -1.275, .185), .030, .026), .03); pi = smin(pi, eli(p - vec3(-.030, -1.285, .185), vec3(.034, .036, .020)), .02);
  pd = smin(pd, cap(p, tD, vec3(.006, -1.262, .225), .030, .026), .03); pd = smin(pd, eli(p - vec3(.002, -1.275, .225), vec3(.034, .036, .020)), .02);
  float piernas = min(pi, pd);
  d = smin(d, piernas, .02);
  vec2 r = vec2(d, 1.);

  // la manta, con sus pliegues, el nudo y la punta que cuelga
  vec3 m = p - vec3(.004, -.585, .168);
  float ang = atan(m.y - .10, m.x + .28);
  float t = eli(m, vec3(.172, .100, .108));
  t = smin(t, eli(m - vec3(-.03, -.075, .02), vec3(.120, .075, .088)), .05);
  t += sin(ang * 46. + m.x * 10.) * .0075;
  t = smax(t, m.y - .085 + m.x * .16, .02);
  t = smin(t, length(m - vec3(.158, .035, .035)) - .034, .02);
  float cola = cap(m, vec3(.168, .02, .03), vec3(.186 + .012 * sin(m.y * 30.), -.185, .020), .020, .034) + sin((m.x + m.y * .12) * 150.) * .005;
  t = smin(t, smax(smax(cola, abs(m.z - .014) - .030, .02), -m.y - .185 - (m.x - .18) * .9, .02), .02);
  r = u(r, vec2(t * .8, 3.));

  r = u(r, cabeza(p));
  // clavos
  float cl = min(length(p - vec3(-.822, .104, .150)), length(p - vec3(.822, .104, .150))) - .0125;
  cl = min(cl, length(p - vec3(.004, -1.232, .254)) - .014);
  return u(r, vec2(cl, 5.));
}

float trazo(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
float inri(vec2 p) { // letras de palo, alto 1
  float d = 9.; const float H = .5;
  vec2 q = p - vec2(-1.05, 0.); d = min(d, trazo(q, vec2(0., -H), vec2(0., H)));
  q = p - vec2(-.62, 0.); d = min(d, min(trazo(q, vec2(-.02, -H), vec2(-.02, H)), min(trazo(q, vec2(-.02, H), vec2(.44, -H)), trazo(q, vec2(.44, -H), vec2(.44, H)))));
  q = p - vec2(.26, 0.); d = min(d, min(trazo(q, vec2(-.02, -H), vec2(-.02, H)), min(trazo(q, vec2(.06, -.02), vec2(.36, -H)), max(abs(length((q - vec2(.10, .24)) * vec2(1., 1.)) - .26), -(q.x - .0)))));
  d = min(d, min(trazo(q, vec2(-.02, .5), vec2(.10, .5)), trazo(q, vec2(-.02, -.02), vec2(.10, -.02))));
  q = p - vec2(1.05, 0.); return min(d, trazo(q, vec2(0., -H), vec2(0., H)));
}
float letrero(vec3 p) {
  vec3 q = p - vec3(0., .425, .095); q.xy = gira(q.xy, -.03);
  float d = caja(q, vec3(.165, .058, .020), .010);
  return d + .010 * (1. - smoothstep(.0, .012, inri(q.xy / .066) * .066 - .0045)); // letras hundidas
}
vec2 mapa(vec3 p) { vec2 r = u(vec2(cruz(p), 0.), cristo(p)); return p.y > .30 ? u(r, vec2(letrero(p), 6.)) : r; }
vec3 normal(vec3 p) { vec2 e = vec2(.0009, 0.); return normalize(vec3(mapa(p + e.xyy).x - mapa(p - e.xyy).x, mapa(p + e.yxy).x - mapa(p - e.yxy).x, mapa(p + e.yyx).x - mapa(p - e.yyx).x)); }
float sombra(vec3 p, vec3 l) { float r = 1., t = .012; for (int i = 0; i < 46; i++) { float h = mapa(p + l * t).x; r = min(r, 9. * h / t); t += clamp(h, .006, .05); if (r < .01 || t > 1.) break; } return clamp(r, 0., 1.); }
float hueco(vec3 p, vec3 n) { float o = 0., k = 1.; for (int i = 1; i <= 5; i++) { float h = .012 * float(i * i) * .55; o += (h - mapa(p + n * h).x) * k; k *= .72; } return clamp(1. - 5.5 * o, 0., 1.); }

vec4 rayo(vec2 xy) {
  vec3 p = vec3(xy, .62);
  float t = 0.; vec2 h;
  for (int i = 0; i < 150; i++) { h = mapa(p); if (h.x < .0004) break; p.z -= h.x * .8; if (p.z < -.2) return vec4(0.); }
  vec3 n = normal(p), v = vec3(0., 0., 1.);
  vec3 l = normalize(vec3(-.55, .72, .70));
  float dif = max(dot(n, l), 0.), s = sombra(p + n * .003, l), ao = hueco(p, n);
  vec3 hv = normalize(l + v);
  float esp = pow(max(dot(n, hv), 0.), 34.) * s, fil = pow(1. - max(n.z, 0.), 2.2);
  float rell = max(dot(n, normalize(vec3(.75, -.25, .45))), 0.);
  vec3 col;
  if (h.y < .5) { // plástico negro
    vec3 base = vec3(.046, .050, .048);
    col = base * (.45 + 1.5 * dif * mix(.25, 1., s)) * mix(.35, 1., ao);
    col += vec3(.62, .68, .64) * pow(max(dot(n, hv), 0.), 16.) * .30 * mix(.3, 1., s);
    col += vec3(.52, .58, .54) * smoothstep(.08, .80, fil) * (.18 + .82 * smoothstep(-.4, .9, dot(n.xy, vec2(-.45, .9)))) * .85;
  } else {
    float lu = .16 + .95 * dif * mix(.12, 1., s) + .20 * rell;
    lu *= mix(.22, 1., ao);
    vec3 osc = vec3(.085, .080, .060), med = vec3(.60, .575, .470), cla = vec3(.985, .965, .870);
    if (h.y == 2.) { med = vec3(.255, .205, .150); cla = vec3(.60, .515, .390); osc *= .7; }
    if (h.y == 3.) { med *= 1.06; }
    if (h.y == 4.) { med = vec3(.20, .165, .115); cla = vec3(.56, .48, .34); osc *= .6; }
    if (h.y == 6.) { med *= .92; cla *= .95; float g = inri(gira(p.xy - vec2(0., .425), -.03) / .066) * .066; col = vec3(0.); med = mix(vec3(.10, .08, .06), med, smoothstep(.004, .010, g)); cla = mix(vec3(.18, .15, .11), cla, smoothstep(.004, .010, g)); }
    if (h.y == 5.) { med = vec3(.20); cla = vec3(.62); }
    col = lu < .5 ? mix(osc, med, lu * 2.) : mix(med, cla, min(1., (lu - .5) * 1.55));
    col += vec3(1., .97, .88) * esp * .34;
  }
  return vec4(col, 1.);
}
void main() {
  vec4 c = vec4(0.);
  const int A = 3;
  for (int i = 0; i < A; i++) for (int j = 0; j < A; j++) {
    vec2 f = gl_FragCoord.xy + (vec2(i, j) + .5) / float(A) - .5;
    c += rayo((f - uRes * .5) / uZoom + uCentro);
  }
  c /= float(A * A);
  vec3 k = pow(c.rgb / max(c.a, .001), vec3(1. / 1.18));
  if (false) { // sprite: 15 bits con trama (menos en el plástico oscuro) y orilla dura
    ivec2 q = ivec2(gl_FragCoord.xy) & 3;
    float b = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.)[q.x + q.y * 4] / 16. + .03;
    float luz = dot(k, vec3(.3, .6, .1));
    k = floor(k * 31. + mix(.5, b, smoothstep(.24, .42, luz))) / 31.;
    c.a = step(.5, c.a);
  }
  sale = vec4(k * c.a, c.a);
}
