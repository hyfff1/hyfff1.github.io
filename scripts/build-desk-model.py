#!/usr/bin/env python3
"""Generate public/models/desk.glb — original low-poly desk scene.

Coordinates, anchors and camera markers mirror src/desk/placeholder.js so the
GLB is a drop-in replacement for the procedural placeholder (see src/desk/placeholder.js).
No third-party assets, no brand logos. Run: python scripts/build-desk-model.py
"""
import json
import math
import os
import struct

ROOT = os.path.join(os.path.dirname(__file__), '..')
OUT = os.path.join(ROOT, 'public', 'models', 'desk.glb')

# ---------------------------------------------------------------- geometry
def box(sx, sy, sz):
    x, y, z = sx / 2, sy / 2, sz / 2
    faces = [
        ((0, 0, 1), [(-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]),
        ((0, 0, -1), [(x, -y, -z), (-x, -y, -z), (-x, y, -z), (x, y, -z)]),
        ((0, 1, 0), [(-x, y, z), (x, y, z), (x, y, -z), (-x, y, -z)]),
        ((0, -1, 0), [(-x, -y, -z), (x, -y, -z), (x, -y, z), (-x, -y, z)]),
        ((1, 0, 0), [(x, -y, z), (x, -y, -z), (x, y, -z), (x, y, z)]),
        ((-1, 0, 0), [(-x, -y, -z), (-x, -y, z), (-x, y, z), (-x, y, -z)]),
    ]
    pos, nor, idx = [], [], []
    for n, quad in faces:
        base = len(pos)
        pos.extend(quad)
        idx.extend([base, base + 1, base + 2, base, base + 2, base + 3])
    return pos, [n for n, _ in faces for _ in range(4)], idx

def tube(rt, rb, h, seg, capped=True):
    """Cylinder/cone along local Y, centred at origin. capped=False → open side only."""
    pos, nor, idx = [], [], []
    k = (rb - rt) / h  # slope for tapered normals
    norm = math.hypot(1, k)
    for i in range(seg + 1):
        a = i / seg * math.tau
        c, s = math.cos(a), math.sin(a)
        pos.append((rb * c, -h / 2, rb * s))
        nor.append((c / norm, k / norm, s / norm))
        pos.append((rt * c, h / 2, rt * s))
        nor.append((c / norm, k / norm, s / norm))
    for i in range(seg):
        b0, t0, b1, t1 = i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 3
        idx.extend([b0, t0, b1, t0, t1, b1])
    if capped:
        for y, r, ny in ((h / 2, rt, 1), (-h / 2, rb, -1)):
            centre = len(pos)
            pos.append((0, y, 0))
            nor.append((0, ny, 0))
            start = len(pos)
            for i in range(seg + 1):
                a = i / seg * math.tau
                pos.append((r * math.cos(a), y, r * math.sin(a)))
                nor.append((0, ny, 0))
            for i in range(seg):
                tri = (centre, start + i, start + i + 1) if ny > 0 else (centre, start + i + 1, start + i)
                idx.extend(tri)
    return pos, nor, idx

def torus(R, r, radial_seg, tubular_seg, arc):
    """Matches THREE.TorusGeometry: ring in local XY plane."""
    pos, nor, idx = [], [], []
    for i in range(tubular_seg + 1):
        u = i / tubular_seg * arc
        cu, su = math.cos(u), math.sin(u)
        for j in range(radial_seg + 1):
            v = j / radial_seg * math.tau
            cv, sv = math.cos(v), math.sin(v)
            pos.append(((R + r * cv) * cu, (R + r * cv) * su, r * sv))
            nor.append((cv * cu, cv * su, sv))
    row = radial_seg + 1
    for i in range(tubular_seg):
        for j in range(radial_seg):
            a, b = i * row + j, (i + 1) * row + j
            idx.extend([a, b, a + 1, b, b + 1, a + 1])
    return pos, nor, idx

def fan(r, seg):
    """Circle in local XY plane facing +Z (THREE.CircleGeometry)."""
    pos, nor, idx = [(0, 0, 0)], [(0, 0, 1)], []
    for i in range(seg + 1):
        a = i / seg * math.tau
        pos.append((r * math.cos(a), r * math.sin(a), 0))
        nor.append((0, 0, 1))
    for i in range(seg):
        idx.extend([0, i + 2, i + 1])
    return pos, nor, idx

def quad(w, h):
    """Plane in local XY plane facing +Z (THREE.PlaneGeometry)."""
    x, y = w / 2, h / 2
    return ([(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0)],
            [(0, 0, 1)] * 4, [0, 1, 2, 0, 2, 3])

# ------------------------------------------------------- baked rotations
def rot_x(p, a):
    x, y, z = p
    c, s = math.cos(a), math.sin(a)
    return (x, y * c - z * s, y * s + z * c)

def rot_y(p, a):
    x, y, z = p
    c, s = math.cos(a), math.sin(a)
    return (x * c + z * s, y, -x * s + z * c)

def rot_z(p, a):
    x, y, z = p
    c, s = math.cos(a), math.sin(a)
    return (x * c - y * s, x * s + y * c, z)

def bake(geom, fn, a):
    pos, nor, idx = geom
    return ([fn(p, a) for p in pos], [fn(n, a) for n in nor], idx)

# ---------------------------------------------------------------- palette
def hex_rgb(value):
    value = value.lstrip('#')
    return [int(value[i:i + 2], 16) / 255 for i in (0, 2, 4)]

MATERIALS = {}
def mat(name, color, roughness=0.72, metalness=0.02):
    MATERIALS[name] = {
        'name': name,
        'pbrMetallicRoughness': {
            'baseColorFactor': [*hex_rgb(color), 1.0],
            'roughnessFactor': roughness,
            'metallicFactor': metalness,
        },
    }
    return name

WOOD = mat('wood', '#76533b')
DARK = mat('dark', '#242824')
DARK_MONITOR = mat('dark_monitor', '#242824')
DARK_LAMP = mat('dark_lamp', '#242824')
METAL = mat('metal', '#777c72', 0.35, 0.65)
METAL_LAMP = mat('metal_lamp', '#777c72', 0.35, 0.65)
PAPER = mat('paper_notebook', '#d8d0bd')
CERAMIC = mat('ceramic_mug', '#a7afa0')
CERAMIC_HANDLE = mat('ceramic_handle', '#a7afa0')
RED = mat('red_band', '#b94b48')
GOLD = mat('gold_coin', '#d9b46a', 0.3, 0.85)
COFFEE = mat('coffee', '#30231b')
FLOOR = mat('floor', '#262923')
WALL = mat('wall', '#30342d')

# ---------------------------------------------------------------- scene
MESHES = []   # (positions, normals, indices, material)
NODES = []    # glTF node dicts

def add_mesh(geom, material):
    MESHES.append((*geom, material))
    return len(MESHES) - 1

def add_node(name, mesh=None, t=None, q=None, children=None, parent=None):
    node = {'name': name}
    if mesh is not None:
        node['mesh'] = mesh
    if t is not None:
        node['translation'] = list(t)
    if q is not None:
        node['rotation'] = list(q)
    if children:
        node['children'] = children
    NODES.append(node)
    index = len(NODES) - 1
    if parent is not None:
        NODES[parent].setdefault('children', []).append(index)
    return index

Z90 = (0, 0, math.sin(math.pi / 4), math.cos(math.pi / 4))

# Desk top + legs
add_node('desk', add_mesh(box(5.4, 0.18, 2.7), WOOD), t=(0, 0, 0))
for i, (x, z) in enumerate(((2.35, 1.05), (2.35, -1.05), (-2.35, 1.05), (-2.35, -1.05))):
    add_node(f'desk_leg_{i}', add_mesh(box(0.16, 2.5, 0.16), DARK), t=(x, -1.32, z))

# Monitor (screen keeps the 1280:1024 cutout ratio via screen_anchor)
add_node('monitor', add_mesh(box(2.72, 2.12, 0.14), DARK_MONITOR), t=(0, 1.45, -0.57))
add_node('monitor_stand', add_mesh(box(0.16, 0.7, 0.14), METAL), t=(0, 0.37, -0.54))
add_node('monitor_foot', add_mesh(box(0.9, 0.06, 0.48), METAL), t=(0, 0.12, -0.44))
add_node('screen_anchor', t=(0, 1.47, -0.485))

# Keyboard + keys
add_node('keyboard', add_mesh(box(1.75, 0.06, 0.58), DARK), t=(0, 0.14, 0.55))
key_mesh = add_mesh(box(0.105, 0.025, 0.09), METAL)
for row in range(4):
    for col in range(12):
        add_node(f'key_{row}_{col}', key_mesh, t=(-0.68 + col * 0.125, 0.185, 0.37 + row * 0.115))

# Coin (spins around local Y; placeholder rotation.z = PI/2)
add_node('hit_coin', add_mesh(tube(0.25, 0.25, 0.055, 48), GOLD), t=(-1.75, 0.24, 0.45), q=Z90)

# Notebook + band
add_node('hit_notebook', add_mesh(box(1.05, 0.09, 1.38), PAPER), t=(1.65, 0.16, 0.38))
add_node('notebook_band', add_mesh(box(0.07, 0.105, 1.38), RED), t=(1.86, 0.17, 0.38))

# Mug + coffee + handle
add_node('hit_mug', add_mesh(tube(0.29, 0.25, 0.58, 24, capped=False), CERAMIC), t=(-1.55, 0.39, -0.6))
add_node('mug_coffee', add_mesh(bake(fan(0.25, 24), rot_x, -math.pi / 2), COFFEE), t=(-1.55, 0.68, -0.6))
add_node('mug_handle', add_mesh(bake(torus(0.21, 0.055, 10, 20, math.pi * 1.65), rot_y, math.pi / 2), CERAMIC_HANDLE),
         t=(-1.25, 0.42, -0.6))
add_node('steam_anchor', t=(-1.55, 0.74, -0.6))

# Lamp (group — hover/click resolves to this named root)
lamp = add_node('hit_lamp', t=(2.05, 0.12, -0.75))
add_node('lamp_base', add_mesh(tube(0.35, 0.4, 0.08, 24), METAL_LAMP), parent=lamp)
add_node('lamp_stem', add_mesh(bake(tube(0.045, 0.045, 1.65, 12), rot_z, -0.15), METAL_LAMP), t=(0, 0.83, 0), parent=lamp)
add_node('lamp_shade', add_mesh(bake(tube(0.0, 0.38, 0.48, 24, capped=False), rot_z, -0.65), DARK_LAMP),
         t=(0.15, 1.62, 0), parent=lamp)

# Floor + wall
add_node('floor', add_mesh(bake(quad(30, 30), rot_x, -math.pi / 2), FLOOR), t=(0, -2.58, 0))
add_node('wall', add_mesh(quad(18, 10), WALL), t=(0, 1.2, -2.1))

# Camera markers
add_node('cam_idle', t=(5.8, 3.4, 7.4))
add_node('cam_desk', t=(3.6, 2.5, 5.2))
add_node('cam_monitor', t=(0, 1.48, 2.15))

TOP_LEVEL = [i for i, n in enumerate(NODES) if not any(i in (p.get('children') or []) for p in NODES)]

# ---------------------------------------------------------------- packing
buffer = bytearray()
accessors = []
buffer_views = []

def push(data, target):
    while len(buffer) % 4:
        buffer.append(0)
    view = {'buffer': 0, 'byteOffset': len(buffer), 'byteLength': len(data), 'target': target}
    buffer.extend(data)
    buffer_views.append(view)
    return len(buffer_views) - 1

gltf_meshes = []
for pos, nor, idx, material in MESHES:
    flat_pos = [c for p in pos for c in p]
    flat_nor = [c for n in nor for c in n]
    pos_view = push(struct.pack(f'<{len(flat_pos)}f', *flat_pos), 34962)
    nor_view = push(struct.pack(f'<{len(flat_nor)}f', *flat_nor), 34962)
    idx_view = push(struct.pack(f'<{len(idx)}I', *idx), 34963)
    lo = [min(p[i] for p in pos) for i in range(3)]
    hi = [max(p[i] for p in pos) for i in range(3)]
    accessors.append({'bufferView': pos_view, 'componentType': 5126, 'count': len(pos),
                      'type': 'VEC3', 'min': lo, 'max': hi})
    pos_acc = len(accessors) - 1
    accessors.append({'bufferView': nor_view, 'componentType': 5126, 'count': len(nor), 'type': 'VEC3'})
    nor_acc = len(accessors) - 1
    accessors.append({'bufferView': idx_view, 'componentType': 5125, 'count': len(idx), 'type': 'SCALAR'})
    idx_acc = len(accessors) - 1
    gltf_meshes.append({'primitives': [{'attributes': {'POSITION': pos_acc, 'NORMAL': nor_acc},
                                        'indices': idx_acc,
                                        'material': list(MATERIALS).index(material)}]})

while len(buffer) % 4:
    buffer.append(0)

gltf = {
    'asset': {'version': '2.0', 'generator': 'scripts/build-desk-model.py (original geometry)'},
    'scene': 0,
    'scenes': [{'nodes': TOP_LEVEL}],
    'nodes': NODES,
    'meshes': gltf_meshes,
    'materials': list(MATERIALS.values()),
    'accessors': accessors,
    'bufferViews': buffer_views,
    'buffers': [{'byteLength': len(buffer)}],
}

json_chunk = json.dumps(gltf, separators=(',', ':')).encode()
while len(json_chunk) % 4:
    json_chunk += b' '
while len(buffer) % 4:
    buffer.append(0)

total = 12 + 8 + len(json_chunk) + 8 + len(buffer)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, 'wb') as fh:
    fh.write(struct.pack('<III', 0x46546C67, 2, total))
    fh.write(struct.pack('<II', len(json_chunk), 0x4E4F534A))
    fh.write(json_chunk)
    fh.write(struct.pack('<II', len(buffer), 0x004E4942))
    fh.write(buffer)

triangles = sum(len(m[2]) // 3 for m in MESHES)
print(f'wrote {OUT} ({total / 1024:.1f} KiB, {len(MESHES)} meshes, {triangles} triangles, {len(NODES)} nodes)')
