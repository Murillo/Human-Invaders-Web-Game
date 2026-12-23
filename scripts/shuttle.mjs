import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { writeFileSync } from 'node:fs';

// GLTFExporter uses the browser FileReader API.
globalThis.FileReader = class {
    async readAsArrayBuffer(blob) {
        this.result = await blob.arrayBuffer();
        this.onloadend();
    }
};
const parts = new Map();
function material(name, color, glow = 0.09) {
    const m = new T.MeshStandardMaterial({
        name,
        color,
        emissive: color,
        emissiveIntensity: glow,
        roughness: 0.52,
    });
    parts.set(m, []);
    return m;
}
const white = material('Ceramic', 0xe8f1fa),
    dark = material('Carbon', 0x19263c),
    grey = material('Titanium', 0x657993),
    orange = material('Solar', 0xff5615, 0.32),
    blue = material('Visor', 0x087bc4, 0.45),
    light = material('Ion', 0x52edff, 1);
function add(g, m) {
    g.deleteAttribute('uv');
    parts.get(m).push(g.index ? g.toNonIndexed() : g);
}
function box(x, y, z, w, h, d, m) {
    add(new T.BoxGeometry(w, h, d).translate(x, y, z), m);
}
// Elliptic cross sections [z, horizontal radius, vertical radius, center height].
function hull(rows, m, x = 0) {
    const rings = rows.map(([z, w, h, y]) =>
        Array.from({ length: 16 }, (_, i) => {
            const a = (i * Math.PI) / 8;
            return [x + w * Math.cos(a), y + h * Math.sin(a), z];
        })
    );
    const vertices = [];
    for (let i = 1; i < rings.length; i++) {
        const a = rings[i - 1],
            b = rings[i];
        for (let j = 0; j < 16; j++) {
            const k = (j + 1) % 16;
            vertices.push(...a[j], ...a[k], ...b[k], ...a[j], ...b[k], ...b[j]);
        }
    }
    for (const ring of [rings[0].slice().reverse(), rings.at(-1)])
        for (let i = 2; i < 16; i++) vertices.push(...ring[0], ...ring[i - 1], ...ring[i]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    g.computeVertexNormals();
    add(g, m);
}
function panel(points, depth, m, fin = false) {
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    if (fin) g.translate(0, 0, -depth / 2).rotateY(-Math.PI / 2);
    else g.rotateX(Math.PI / 2).translate(0, depth / 2 - 0.36, 0);
    add(g, m);
}
hull(
    [
        [-4, 0.52, 0.54, -0.15],
        [-3.4, 0.63, 0.67, -0.13],
        [-1, 0.62, 0.67, -0.13],
        [0.55, 0.58, 0.59, -0.16],
        [1.45, 0.43, 0.36, -0.25],
        [1.85, 0.29, 0.23, -0.32],
    ],
    white
);
hull(
    [
        [1.84, 0.295, 0.235, -0.32],
        [2.07, 0.2, 0.16, -0.34],
        [2.18, 0.055, 0.05, -0.35],
    ],
    dark
);
hull(
    [
        [-4, 0.48, 0.23, -0.56],
        [-3, 0.58, 0.27, -0.63],
        [0.48, 0.54, 0.22, -0.59],
        [1.84, 0.24, 0.09, -0.46],
    ],
    dark
);
hull(
    [
        [-0.32, 0.37, 0.24, 0.29],
        [0.42, 0.5, 0.36, 0.29],
        [0.97, 0.45, 0.32, 0.21],
        [1.6, 0.26, 0.14, -0.1],
    ],
    white
);
hull(
    [
        [0.46, 0.49, 0.33, 0.31],
        [0.89, 0.49, 0.34, 0.25],
        [1.44, 0.325, 0.18, 0.012],
    ],
    dark
);
for (const s of [-1, 1]) {
    hull(
        [
            [0.64, 0.19, 0.19, 0.45],
            [0.94, 0.206, 0.198, 0.39],
            [1.34, 0.126, 0.098, 0.14],
        ],
        blue,
        0.212 * s
    );
    const wing = (p, d, m) =>
        panel(
            p.map(([x, z]) => [s * x, z]),
            d,
            m
        );
    wing(
        [
            [0.38, 0.8],
            [1.65, -2.18],
            [1.65, -3.48],
            [0.38, -3.77],
        ],
        0.18,
        dark
    );
    wing(
        [
            [0.45, 0.34],
            [1.57, -2.23],
            [1.57, -3.34],
            [0.45, -3.59],
        ],
        0.196,
        white
    );
    wing(
        [
            [1.23, -1.44],
            [1.48, -2.02],
            [1.48, -3.33],
            [1.23, -3.39],
        ],
        0.21,
        orange
    );
    for (let i = 0; i < 3; i++) box(s * 0.92, -0.25, -3.22 + i * 0.14, 0.38, 0.028, 0.067, dark);
    box(s * 1.61, -0.25, -2.56, 0.064, 0.055, 0.48, light);
    hull(
        [
            [-4.16, 0.31, 0.32, 0.025],
            [-3.52, 0.365, 0.38, 0.025],
            [-2.59, 0.32, 0.32, 0.025],
            [-1.93, 0.12, 0.12, -0.08],
        ],
        grey,
        s * 0.55
    );
    hull(
        [
            [-3.45, 0.37, 0.389, 0.025],
            [-3.19, 0.36, 0.38, 0.025],
        ],
        orange,
        s * 0.55
    );
}
for (let i = 0; i < 5; i++) {
    const z = -2.67 + i * 0.47;
    hull(
        [
            [z, 0.477, 0.23, 0.375],
            [z + 0.43, 0.477, 0.23, 0.375],
        ],
        white
    );
}
box(0, 0.603, -1.51, 0.042, 0.024, 2.32, grey);
panel(
    [
        [-4.28, 0.32],
        [-4.42, 1.45],
        [-3.96, 1.45],
        [-2.34, 0.39],
    ],
    0.14,
    dark,
    true
);
panel(
    [
        [-4.21, 0.48],
        [-4.32, 1.36],
        [-3.98, 1.36],
        [-2.68, 0.48],
    ],
    0.15,
    white,
    true
);
panel(
    [
        [-4.32, 1.12],
        [-4.37, 1.36],
        [-3.96, 1.36],
        [-3.61, 1.12],
    ],
    0.16,
    orange,
    true
);
for (const [x, y] of [
    [-0.53, 0.03],
    [0.53, 0.03],
    [0, -0.45],
]) {
    hull(
        [
            [-4.8, 0.31, 0.31, y],
            [-4.38, 0.23, 0.23, y],
            [-4.12, 0.31, 0.31, y],
            [-3.86, 0.28, 0.28, y],
        ],
        dark,
        x
    );
    hull(
        [
            [-4.76, 0.312, 0.312, y],
            [-4.68, 0.302, 0.302, y],
        ],
        grey,
        x
    );
    hull(
        [
            [-4.81, 0.245, 0.245, y],
            [-4.79, 0.245, 0.245, y],
        ],
        light,
        x
    );
}
const scene = new T.Scene();
for (const [m, list] of parts) scene.add(new T.Mesh(mergeGeometries(list), m));
const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
writeFileSync(new URL('../src/library/game/Aurora.glb', import.meta.url), Buffer.from(glb));
