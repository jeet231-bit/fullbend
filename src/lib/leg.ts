/**
 * The hero's taped leg, in plain WebGL with no library. The leg is one tube swept along a line that
 * bends at the knee; the tape strips lie on the same surface, so they stretch and fold with it.
 */

import { MAX_BEND } from './bend.ts';

type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB;
const SKIN = rgb('#2B7284'), PINK = rgb('#FF7A9C'), BLUE = rgb('#8CCBEA'), PETROL = rgb('#0E3A46'), TRACK = rgb('#BCD5DF');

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
const HEEL = -.27, TOE = .88;
const footHeight = curve([[-.27, .17], [-.12, .215], [0, .23], [.2, .19], [.45, .125], [.7, .085], [.88, .07]]);
const footWidth = curve([[-.27, .13], [-.12, .15], [0, .16], [.2, .165], [.45, .19], [.7, .2], [.88, .17]]);

interface Tape { path: [number, number][]; width: number; lift: number; color: RGB }
// Points are [distance along the leg, angle around it]; 0 is the shin side, positive faces the viewer.
const tapes: Tape[] = [
  { path: [[-1.2, .5], [-.7, .55], [-.3, .95], [0, 1.3], [.25, 1.05], [.5, .45]], width: .17, lift: .014, color: PINK },
  { path: [[-1.1, -.3], [-.7, -.4], [-.3, -.8], [0, -1.1], [.25, -.85], [.5, -.2]], width: .17, lift: .014, color: PINK },
  { path: [[.33, -1.7], [.36, -.9], [.38, 0], [.36, .9], [.3, 1.9]], width: .16, lift: .026, color: BLUE },
  { path: [[.55, 2.35], [.9, 2.3], [1.25, 2.2], [1.55, 2.1]], width: .16, lift: .014, color: BLUE },
];

/** lit: 0 is flat color, 1 is the leg, 2 is tape. */
interface Grid { rows: number; cols: number; wrap: boolean; color: RGB; lit: number; at: (r: number, c: number) => RGB }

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

export function createLeg(canvas: HTMLCanvasElement, options: WebGLContextAttributes = {}): Leg | null {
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // The bent centre line, rebuilt for every angle: x, y and direction at each sample.
  const SAMPLES = 160;
  const line = new Float32Array((SAMPLES + 1) * 3);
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
      line.set([x, y, a], i * 3);
      if (s <= 0) { kneeX = x; kneeY = y; }
      const mid = direction(s + step / 2);
      x += Math.cos(mid) * step;
      y += Math.sin(mid) * step;
    }
    for (let i = 0; i <= SAMPLES; i++) { line[i * 3] -= kneeX; line[i * 3 + 1] -= kneeY; }
  }
  function surface(s: number, phi: number, lift: number): RGB {
    const f = ((s - HIP) / (ANKLE - HIP)) * SAMPLES;
    const i = Math.min(SAMPLES - 1, Math.max(0, Math.floor(f))), t = f - i, k = i * 3;
    const mix = (o: number) => line[k + o] + (line[k + 3 + o] - line[k + o]) * t;
    const a = mix(2), cos = Math.cos(phi), sin = Math.sin(phi);
    const crease = 1 - .3 * (bend / 2.4) * Math.exp(-((s / .3) ** 2));
    const cap = s < HIP + .3 ? Math.sqrt(Math.max(0, 1 - ((HIP + .3 - s) / .3) ** 2)) : 1;
    const kneecap = .05 * Math.exp(-(((s + .02) / .17) ** 2)) * Math.max(0, cos) ** 3;
    const out = ((cos > 0 ? front(s) : back(s) * crease) + kneecap) * cap * cos + lift * cos;
    return [mix(0) - Math.sin(a) * out, mix(1) + Math.cos(a) * out, side(s) * cap * sin + lift * sin];
  }

  const grids: Grid[] = [];
  const ring = (c: number, cols: number) => (c / cols) * Math.PI * 2;

  // Dial behind the leg: a track, the measured part, and a tick every ten degrees.
  const arc = (from: () => number, to: () => number, r0: number, r1: number, color: RGB, z: number, rows = 48): Grid => ({
    rows, cols: 2, wrap: false, color, lit: 0,
    at: (r, c) => {
      const a = THIGH_ANGLE - (from() + (to() - from()) * (r / (rows - 1)));
      const radius = c ? r1 : r0;
      return [Math.cos(a) * radius, Math.sin(a) * radius, z];
    },
  });
  const full = (MAX_BEND * Math.PI) / 180;
  grids.push(arc(() => 0, () => full, 1.5, 1.6, TRACK, -.02), arc(() => 0, () => bend, 1.5, 1.6, PINK, 0));
  for (let d = 0; d <= MAX_BEND; d += 10) {
    const a = (d * Math.PI) / 180, w = d % 30 ? .005 : .008;
    grids.push(arc(() => a - w, () => a + w, d % 30 ? 1.36 : 1.28, 1.43, PETROL, 0, 2));
  }

  // Leg and foot.
  const LEG_ROWS = 84, LEG_COLS = 32;
  grids.push({
    rows: LEG_ROWS, cols: LEG_COLS, wrap: true, color: SKIN, lit: 1,
    at: (r, c) => {
      const t = r / (LEG_ROWS - 1);
      return surface(HIP + (ANKLE - HIP) * (t < .12 ? (t * t) / .12 * .5 + t * .5 : t), ring(c, LEG_COLS), 0);
    },
  });
  grids.push({
    rows: 40, cols: 28, wrap: true, color: SKIN, lit: 1,
    at: (r, c) => {
      const u = HEEL + (TOE - HEEL) * (.5 - .5 * Math.cos((Math.PI * r) / 39));
      const k = SAMPLES * 3, a = line[k + 2] + .12, phi = ring(c, 28), height = footHeight(u);
      const end = Math.min(1, u < 0 ? (u - HEEL) / .2 : (TOE - u) / .16);
      const cap = Math.sqrt(Math.max(0, 1 - (1 - end) ** 2));
      const down = .3 - height + height * cap * Math.cos(phi);
      return [
        line[k] - Math.sin(a) * u + Math.cos(a) * down,
        line[k + 1] + Math.cos(a) * u + Math.sin(a) * down,
        footWidth(u) * cap * Math.sin(phi),
      ];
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
      at: (r, c) => {
        // Rows bunch up at both ends so the round corners stay round.
        const e = .5 - .5 * Math.cos((r / (rows - 1)) * Math.PI), u = e * last;
        const s = alongS(u), phi = aroundPhi(u), radius = side(s);
        const ds = alongS(Math.min(last, u + .02)) - alongS(Math.max(0, u - .02));
        const dp = (aroundPhi(Math.min(last, u + .02)) - aroundPhi(Math.max(0, u - .02))) * radius;
        const len = Math.hypot(ds, dp) || 1, half = tape.width / 2;
        const fromEnd = Math.min(e, 1 - e) * length;
        const round = fromEnd < half ? Math.sqrt(Math.max(0, 1 - (1 - fromEnd / half) ** 2)) : 1;
        const w = (c / (cols - 1) - .5) * tape.width * round;
        return surface(s - (dp / len) * w, phi + ((ds / len) * w) / radius, tape.lift);
      },
    });
  }

  const total = grids.reduce((n, g) => n + g.rows * g.cols, 0);
  const position = new Float32Array(total * 3), normal = new Float32Array(total * 3);
  const color = new Float32Array(total * 3), lit = new Float32Array(total);
  const index: number[] = [];
  let start = 0;
  for (const g of grids) {
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const v = start + r * g.cols + c;
      color.set(g.color, v * 3);
      lit[v] = g.lit;
      if (r < g.rows - 1 && (g.wrap || c < g.cols - 1)) {
        const right = start + r * g.cols + ((c + 1) % g.cols);
        index.push(v, right, v + g.cols, right, right + g.cols, v + g.cols);
      }
    }
    start += g.rows * g.cols;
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
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  gl.uniform2f(gl.getUniformLocation(program, 'yaw'), Math.cos(-.3), Math.sin(-.3));
  gl.enable(gl.DEPTH_TEST);

  return {
    draw(degrees) {
      bend = (degrees * Math.PI) / 180;
      rebuildLine();
      let v = 0;
      for (const g of grids) for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++, v++) position.set(g.at(r, c), v * 3);
      normal.fill(0);
      for (let i = 0; i < index.length; i += 3) {
        const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3;
        const ux = position[b] - position[a], uy = position[b + 1] - position[a + 1], uz = position[b + 2] - position[a + 2];
        const wx = position[c] - position[a], wy = position[c + 1] - position[a + 1], wz = position[c + 2] - position[a + 2];
        const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
        for (const k of [a, b, c]) { normal[k] += nx; normal[k + 1] += ny; normal[k + 2] += nz; }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, position);
      gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, normal);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    },
    destroy() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}