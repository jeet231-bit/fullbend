/**
 * The taped leg in the knee self-check, in plain WebGL with no library. The leg is one tube swept along a line that
 * bends at the knee; the tape strips lie on the same surface, so they stretch and fold with it.
 */

import { MAX_BEND } from './bend.ts';

type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB;
const SKIN = rgb('#2B7284'), PINK = rgb('#FF7A9C'), SAGE = rgb('#C9D6CA'), PETROL = rgb('#0E3A46'), TRACK = rgb('#B4C1B8');

const HIP = -1.9, ANKLE = 1.85;
const THIGH_ANGLE = (-40 * Math.PI) / 180;

/** Smooth curve through [x, y] points. */
function curve(points: [number, number][]) {
  const slope = points.map((_, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  });
  return (x: number) => {
    if (x <= points[0][0]) return points[0][1];
    let i = 1;
    while (i < points.length - 1 && x > points[i][0]) i++;
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    const w = x1 - x0, t = Math.min(1, (x - x0) / w), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * w * slope[i - 1] + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * w * slope[i];
  };
}

// Radius to the front, back and side, from hip to ankle.
const front = curve([[-1.9, .42], [-1.4, .45], [-.9, .42], [-.45, .35], [-.15, .32], [0, .32], [.2, .28], [.5, .25], [.9, .22], [1.3, .175], [1.6, .15], [1.85, .15]]);
const back = curve([[-1.9, .47], [-1.4, .47], [-.9, .41], [-.45, .34], [-.15, .31], [0, .3], [.2, .32], [.5, .4], [.9, .37], [1.3, .23], [1.6, .16], [1.85, .16]]);
const side = curve([[-1.9, .46], [-1.4, .46], [-.9, .41], [-.45, .35], [-.15, .32], [0, .32], [.2, .3], [.5, .31], [.9, .27], [1.3, .19], [1.6, .155], [1.85, .15]]);
// Foot, from heel to toe: half height and half width. Both ends are rounded off separately.
const FLEX_SIN = Math.sin(.12), FLEX_COS = Math.cos(.12);
const HEEL = -.27, TOE = .88;
const footHeight = curve([[-.27, .17], [-.12, .215], [0, .23], [.2, .19], [.45, .125], [.7, .085], [.88, .07]]);
const footWidth = curve([[-.27, .13], [-.12, .15], [0, .16], [.2, .165], [.45, .19], [.7, .2], [.88, .17]]);

interface Tape { path: [number, number][]; width: number; lift: number; color: RGB }
// Points are [distance along the leg, angle around it]; 0 is the shin side, positive faces the viewer.
const tapes: Tape[] = [
  { path: [[-1.2, .5], [-.7, .55], [-.3, .95], [0, 1.3], [.25, 1.05], [.5, .45]], width: .17, lift: .014, color: PINK },
  { path: [[-1.1, -.3], [-.7, -.4], [-.3, -.8], [0, -1.1], [.25, -.85], [.5, -.2]], width: .17, lift: .014, color: PINK },
  { path: [[.33, -1.7], [.36, -.9], [.38, 0], [.36, .9], [.3, 1.9]], width: .16, lift: .026, color: SAGE },
  { path: [[.55, 2.35], [.9, 2.3], [1.25, 2.2], [1.55, 2.1]], width: .16, lift: .014, color: SAGE },
];

/** A point on the leg, worked out once. Only the centre line under it moves when the knee bends. */
interface Skin { sample: number; mix: number; out: number; soft: number; z: number }
/** lit: 0 is flat color, 1 is the leg, 2 is tape. */
interface Grid {
  rows: number; cols: number; wrap: boolean; color: RGB; lit: number;
  /** Where each point is: fixed to the leg, or computed ("still" ones only once). */
  skin?: (r: number, c: number) => Skin;
  at?: (r: number, c: number) => RGB;
  still?: boolean;
}

const VERTEX = `attribute vec3 p,n,c;attribute float l;uniform vec2 yaw;varying vec3 vn,vc,vp;varying float vl;
vec3 turn(vec3 v){return vec3(yaw.x*v.x+yaw.y*v.z,v.y,yaw.x*v.z-yaw.y*v.x);}
void main(){vec3 q=turn(p);q.y+=.2;vn=turn(n);vc=c;vl=l;vp=q;float z=q.z-9.;gl_Position=vec4(q.xy*3.95,-1.35*z-14.,-z);}`;
const FRAGMENT = `precision mediump float;varying vec3 vn,vc,vp;varying float vl;
void main(){if(vl<.5){gl_FragColor=vec4(vc,1.);return;}
vec3 v=normalize(vec3(0.,0.,9.)-vp),n=normalize(vn);if(dot(n,v)<0.)n=-n;
float key=max(0.,dot(n,normalize(vec3(.35,.8,.6)))),sky=.5+.5*n.y,rim=pow(1.-max(0.,dot(n,v)),3.);
float gloss=pow(max(0.,dot(n,normalize(normalize(vec3(.35,.8,.6))+v))),28.);
float tape=step(1.5,vl);
gl_FragColor=vec4(vc*mix(.46+.22*sky+.46*key,.72+.14*sky+.2*key,tape)+(rim*vec3(.10,.17,.2)+gloss*.07)*(1.-tape),1.);}`;

export interface Leg { draw: (bend: number) => void; destroy: () => void }

/** Lets the page answer taps and scrolls between the steps of setting up. */
const breathe = () => new Promise<void>(resolve => setTimeout(resolve));

export async function createLeg(canvas: HTMLCanvasElement, options: WebGLContextAttributes = {}): Promise<Leg | null> {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, ...options });
  if (!gl) return null;

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  await breathe();
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  await breathe();

  // The bent centre line, rebuilt for every angle: x, y and direction at each sample.
  const SAMPLES = 160;
  // x, y, direction, and the sine and cosine of the direction.
  const line = new Float32Array((SAMPLES + 1) * 5);
  let bend = 0;
  const direction = (s: number) => {
    const t = Math.min(1, Math.max(0, (s + .32) / .64));
    return THIGH_ANGLE - bend * t * t * (3 - 2 * t);
  };
  function rebuildLine() {
    const step = (ANKLE - HIP) / SAMPLES;
    let x = 0, y = 0, kneeX = 0, kneeY = 0;
    for (let i = 0; i <= SAMPLES; i++) {
      const s = HIP + i * step, a = direction(s);
      line.set([x, y, a, Math.sin(a), Math.cos(a)], i * 5);
      if (s <= 0) { kneeX = x; kneeY = y; }
      const mid = direction(s + step / 2);
      x += Math.cos(mid) * step;
      y += Math.sin(mid) * step;
    }
    for (let i = 0; i <= SAMPLES; i++) { line[i * 5] -= kneeX; line[i * 5 + 1] -= kneeY; }
  }
  function onSkin(s: number, phi: number, lift: number): Skin {
    const f = ((s - HIP) / (ANKLE - HIP)) * SAMPLES;
    const sample = Math.min(SAMPLES - 1, Math.max(0, Math.floor(f)));
    const cos = Math.cos(phi), sin = Math.sin(phi);
    const cap = s < HIP + .3 ? Math.sqrt(Math.max(0, 1 - ((HIP + .3 - s) / .3) ** 2)) : 1;
    const kneecap = .05 * Math.exp(-(((s + .02) / .17) ** 2)) * Math.max(0, cos) ** 3;
    const out = ((cos > 0 ? front(s) : back(s)) + kneecap) * cap * cos + lift * cos;
    // The back of the knee sinks in as it bends.
    const soft = cos > 0 ? 0 : back(s) * cap * cos * (.3 / 2.4) * Math.exp(-((s / .3) ** 2));
    return { sample, mix: f - sample, out, soft, z: side(s) * cap * sin + lift * sin };
  }

  const grids: Grid[] = [];
  const ring = (c: number, cols: number) => (c / cols) * Math.PI * 2;

  // Dial behind the leg: a track, the measured part, and a tick every ten degrees.
  const arc = (from: () => number, to: () => number, r0: number, r1: number, color: RGB, z: number, rows = 48, still = true): Grid => ({
    rows, cols: 2, wrap: false, color, lit: 0, still,
    at: (r, c) => {
      const a = THIGH_ANGLE - (from() + (to() - from()) * (r / (rows - 1)));
      const radius = c ? r1 : r0;
      return [Math.cos(a) * radius, Math.sin(a) * radius, z];
    },
  });
  const full = (MAX_BEND * Math.PI) / 180;
  grids.push(arc(() => 0, () => full, 1.5, 1.6, TRACK, -.02), arc(() => 0, () => bend, 1.5, 1.6, PETROL, 0, 48, false));
  for (let d = 0; d <= MAX_BEND; d += 10) {
    const a = (d * Math.PI) / 180, w = d % 30 ? .005 : .008;
    grids.push(arc(() => a - w, () => a + w, d % 30 ? 1.36 : 1.28, 1.43, PETROL, 0, 2));
  }

  // Leg and foot.
  const LEG_ROWS = 84, LEG_COLS = 32;
  grids.push({
    rows: LEG_ROWS, cols: LEG_COLS, wrap: true, color: SKIN, lit: 1,
    skin: (r, c) => {
      const t = r / (LEG_ROWS - 1);
      return onSkin(HIP + (ANKLE - HIP) * (t < .12 ? (t * t) / .12 * .5 + t * .5 : t), ring(c, LEG_COLS), 0);
    },
  });
  // The foot is rigid, so its shape is worked out once and only turned with the ankle.
  const FOOT_ROWS = 40, FOOT_COLS = 28;
  const foot = Array.from({ length: FOOT_ROWS * FOOT_COLS }, (_, i): RGB => {
    const u = HEEL + (TOE - HEEL) * (.5 - .5 * Math.cos((Math.PI * Math.floor(i / FOOT_COLS)) / (FOOT_ROWS - 1)));
    const phi = ring(i % FOOT_COLS, FOOT_COLS), height = footHeight(u);
    const end = Math.min(1, u < 0 ? (u - HEEL) / .2 : (TOE - u) / .16);
    const cap = Math.sqrt(Math.max(0, 1 - (1 - end) ** 2));
    return [u, .3 - height + height * cap * Math.cos(phi), footWidth(u) * cap * Math.sin(phi)];
  });
  grids.push({
    rows: FOOT_ROWS, cols: FOOT_COLS, wrap: true, color: SKIN, lit: 1,
    at: (r, c) => {
      const [u, down, z] = foot[r * FOOT_COLS + c];
      const k = SAMPLES * 5, sin = line[k + 3], cos = line[k + 4];
      // Toes point slightly down: .12 radians past square with the shin.
      const footSin = sin * FLEX_COS + cos * FLEX_SIN, footCos = cos * FLEX_COS - sin * FLEX_SIN;
      return [line[k] - footSin * u + footCos * down, line[k + 1] + footCos * u + footSin * down, z];
    },
  });

  for (const tape of tapes) {
    const rows = 56, cols = 7;
    const last = tape.path.length - 1;
    const alongS = curve(tape.path.map(([s], i) => [i, s])), aroundPhi = curve(tape.path.map(([, phi], i) => [i, phi]));
    let length = 0;
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * last, b = ((i + 1) / 60) * last;
      length += Math.hypot(alongS(b) - alongS(a), (aroundPhi(b) - aroundPhi(a)) * .33);
    }
    grids.push({
      rows, cols, wrap: false, color: tape.color, lit: 2,
      skin: (r, c) => {
        // Rows bunch up at both ends so the round corners stay round.
        const e = .5 - .5 * Math.cos((r / (rows - 1)) * Math.PI), u = e * last;
        const s = alongS(u), phi = aroundPhi(u), radius = side(s);
        const ds = alongS(Math.min(last, u + .02)) - alongS(Math.max(0, u - .02));
        const dp = (aroundPhi(Math.min(last, u + .02)) - aroundPhi(Math.max(0, u - .02))) * radius;
        const len = Math.hypot(ds, dp) || 1, half = tape.width / 2;
        const fromEnd = Math.min(e, 1 - e) * length;
        const round = fromEnd < half ? Math.sqrt(Math.max(0, 1 - (1 - fromEnd / half) ** 2)) : 1;
        const w = (c / (cols - 1) - .5) * tape.width * round;
        return onSkin(s - (dp / len) * w, phi + ((ds / len) * w) / radius, tape.lift);
      },
    });
  }

  // Unlit parts come first, so their normals can be skipped.
  const total = grids.reduce((n, g) => n + g.rows * g.cols, 0);
  const position = new Float32Array(total * 3), normal = new Float32Array(total * 3);
  const color = new Float32Array(total * 3), lit = new Float32Array(total);
  const skinSample = new Uint16Array(total), skin = new Float32Array(total * 4);
  const index: number[] = [];
  let start = 0, firstLit = 0;
  for (const g of grids) {
    if (!g.lit) firstLit = index.length + (g.rows - 1) * (g.cols - 1) * 6;
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const v = start + r * g.cols + c;
      color.set(g.color, v * 3);
      lit[v] = g.lit;
      if (g.still) position.set(g.at!(r, c), v * 3);
      if (g.skin) {
        const p = g.skin(r, c);
        skinSample[v] = p.sample * 5;
        skin.set([p.mix, p.out, p.soft, p.z], v * 4);
      }
      if (r < g.rows - 1 && (g.wrap || c < g.cols - 1)) {
        const right = start + r * g.cols + ((c + 1) % g.cols);
        index.push(v, right, v + g.cols, right, right + g.cols, v + g.cols);
      }
    }
    start += g.rows * g.cols;
    if (g.lit) await breathe();
  }

  const attribute = (name: string, size: number, data: Float32Array, usage: number) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
    return buffer;
  };
  const positionBuffer = attribute('p', 3, position, gl.DYNAMIC_DRAW);
  const normalBuffer = attribute('n', 3, normal, gl.DYNAMIC_DRAW);
  attribute('c', 3, color, gl.STATIC_DRAW);
  attribute('l', 1, lit, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  const triangles = new Uint16Array(index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
  gl.uniform2f(gl.getUniformLocation(program, 'yaw'), Math.cos(-.3), Math.sin(-.3));
  gl.enable(gl.DEPTH_TEST);

  return {
    draw(degrees) {
      bend = (degrees * Math.PI) / 180;
      rebuildLine();
      let v = 0;
      for (const g of grids) {
        const end = v + g.rows * g.cols;
        if (g.skin) for (; v < end; v++) {
          const k = skinSample[v], p = v * 4, t = skin[p], out = skin[p + 1] - skin[p + 2] * bend, q = v * 3;
          position[q] = line[k] + (line[k + 5] - line[k]) * t - (line[k + 3] + (line[k + 8] - line[k + 3]) * t) * out;
          position[q + 1] = line[k + 1] + (line[k + 6] - line[k + 1]) * t + (line[k + 4] + (line[k + 9] - line[k + 4]) * t) * out;
          position[q + 2] = skin[p + 3];
        } else if (!g.still) for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) position.set(g.at!(r, c), (v + r * g.cols + c) * 3);
        v = end;
      }
      normal.fill(0);
      for (let i = firstLit; i < triangles.length; i += 3) {
        const a = triangles[i] * 3, b = triangles[i + 1] * 3, c = triangles[i + 2] * 3;
        const ux = position[b] - position[a], uy = position[b + 1] - position[a + 1], uz = position[b + 2] - position[a + 2];
        const wx = position[c] - position[a], wy = position[c + 1] - position[a + 1], wz = position[c + 2] - position[a + 2];
        const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
        normal[a] += nx; normal[a + 1] += ny; normal[a + 2] += nz;
        normal[b] += nx; normal[b + 1] += ny; normal[b + 2] += nz;
        normal[c] += nx; normal[c + 1] += ny; normal[c + 2] += nz;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, position);
      gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, normal);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_SHORT, 0);
    },
    destroy() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}