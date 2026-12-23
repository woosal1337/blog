import sys, math, re
import bpy
import numpy as np

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = args[0] if args else "//square.png"
SIZE = int(args[1]) if len(args) > 1 else 2048
SAMPLES = int(args[2]) if len(args) > 2 else 96
ENV = (args[3] if len(args) > 3 else None) or None
MARK = args[4] if len(args) > 4 else None
FINISH = args[5] if len(args) > 5 else "chrome"
YAW, PITCH = (float(v) for v in args[6].split(",")) if len(args) > 6 else (0.0, 0.0)
FRAMES = int(args[7]) if len(args) > 7 else 0
CROP = [float(v) for v in args[8].split(",")] if len(args) > 8 else None

DEPTH = 0.85
N = 384
ROUGHNESS = 0.02
BASE = 0.92
DIST = 7.0
HALF_FRAME = 1.4
MARK_J, MARK_M = 1440, 24
MARK_HARMONICS = 40
MARK_BAND = 3.2
MARK_PILLOW = 7.0
if FINISH == "wire":
    MARK_J, MARK_M = 120, 5
ORBIT_WIDTH = 160.0
ORBIT_TUBE, ORBIT_BALL = 1.5, 3.4
WIRE = 0.0045
FINISHES = {
    "clay": ((0.62, 0.62, 0.62), 0.0, 1.0, 0.3),
    "porcelain": ((0.95, 0.95, 0.95), 0.0, 0.16, 1.15),
    "graphite": ((0.17, 0.17, 0.175), 1.0, 0.2, 0.9),
    "obsidian": ((0.006, 0.006, 0.006), 0.0, 0.02, 1.0),
    "cobalt": ((0.03, 0.12, 0.92), 1.0, 0.1, 0.2),
    "copper": ((0.93, 0.4, 0.2), 1.0, 0.12, 0.0),
    "acid": ((0.62, 0.9, 0.05), 1.0, 0.12, 0.0),
}
MARK_STEP = 4.0
LIGHTS = [
    (-85, 36, 90, 78, 0.95, 0.10, (0, 0.3)),
    (80, 21, 88, 56, 1.05, 0.10, (0.8, -0.5)),
    (0, 89, 34, 30, 1.00, 0.20, (0, 0)),
    (100, -24, 60, 22, 0.16, 0.45, (0, 0)),
    (180, 0, 84, 84, 0.90, 0.15, (0, 0)),
]


def build_square():
    ang = np.linspace(-np.pi / 2, np.pi / 2, N + 1)
    ga, gb = np.meshgrid(ang, ang, indexing="ij")
    x, y, z = np.sin(ga), np.sin(gb), DEPTH * np.cos(ga) * np.cos(gb)
    assert abs(np.abs(x).max() - 1) < 1e-9 and abs(z[0]).max() < 1e-9, "the outline must be the unit square"
    p = np.stack([x, -z, y], -1).reshape(-1, 3)
    idx = np.arange((N + 1) ** 2).reshape(N + 1, N + 1)
    f = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new("square"); me.from_pydata(p.tolist(), [], f.tolist())
    for poly in me.polygons:
        poly.use_smooth = True
    ob = bpy.data.objects.new("square", me); bpy.context.collection.objects.link(ob)
    finish(ob)
    return ob


def flat_material(name, node, **inputs):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    shader = nt.nodes.new(node)
    for key, value in inputs.items():
        shader.inputs[key].default_value = value
    nt.links.new(shader.outputs[0], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    return m


def finish(ob):
    if FINISH == "wire":
        ob.data.materials.append(flat_material("hidden", "ShaderNodeHoldout"))
        ob.data.materials.append(flat_material("line", "ShaderNodeEmission", Color=(0.9, 0.9, 0.9, 1)))
        mod = ob.modifiers.new("wire", "WIREFRAME")
        mod.thickness = WIRE; mod.use_replace = False; mod.material_offset = 1; mod.use_even_offset = False
        return
    ob.data.materials.append(chrome_material())
    if FINISH != "chrome":
        color, metallic, roughness, _ = FINISHES[FINISH]
        bsdf = ob.data.materials[0].node_tree.nodes["Principled BSDF"]
        bsdf.inputs["Base Color"].default_value = (*color, 1)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness


def chrome_material():
    if "chrome" in bpy.data.materials:
        return bpy.data.materials["chrome"]
    m = bpy.data.materials.new("chrome"); m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (BASE, BASE, BASE, 1)
    bsdf.inputs["Metallic"].default_value = 1.0
    bsdf.inputs["Roughness"].default_value = ROUGHNESS
    return m


def parse_rings(svg):
    rings = []
    for d in re.findall(r' d="([^"]+)"', open(svg).read()):
        pts, x, y = [], 0.0, 0.0
        for cmd, body in re.findall(r"([mMlLhHvVzZ])([^mMlLhHvVzZ]*)", d):
            n = [float(v) for v in re.findall(r"-?(?:\d+\.\d+|\.\d+|\d+)", body)]
            if cmd in "mMlL":
                for i in range(0, len(n), 2):
                    x, y = (n[i], n[i + 1]) if cmd.isupper() else (x + n[i], y + n[i + 1])
                    pts.append((x, y))
            else:
                for v in n:
                    if cmd in "hH":
                        x = v if cmd == "H" else x + v
                    elif cmd in "vV":
                        y = v if cmd == "V" else y + v
                    pts.append((x, y))
        if len(pts) > 2 and math.dist(pts[0], pts[-1]) < 0.01:
            pts.pop()
        rings.append(np.array(pts))
    return sorted(rings, key=lambda r: np.ptp(r[:, 0]))


def smooth_ring(p, n):
    f = np.fft.rfft(p, axis=0); f[(MARK_HARMONICS if n > len(p) else n // 4) + 1:] = 0
    q = np.fft.irfft(f, n=n, axis=0) * (n / len(p))
    back = np.fft.irfft(f, n=len(p), axis=0)
    assert np.abs(back - p).max() < 0.05, "the smooth line must stay on the points of the mark"
    return q


def build_mark(svg):
    rings = parse_rings(svg)
    assert len(rings) > 1 and all(len(r) == len(rings[0]) for r in rings), "each line needs the same number of points"
    R = np.stack([smooth_ring(r, MARK_J) for r in rings])
    c = rings[0].mean(0)
    k = HALF_FRAME / 128.0
    verts, faces, count = [], [], 0

    def strip(xy, z):
        nonlocal count
        m = len(xy)
        p = np.stack([(xy[..., 0] - 128) * k, -z * k, (128 - xy[..., 1]) * k], -1)
        verts.append(p.reshape(-1, 3))
        idx = count + np.arange(m * MARK_J).reshape(m, MARK_J); nxt = np.roll(idx, -1, 1)
        faces.append(np.stack([idx[:-1], idx[1:], nxt[1:], nxt[:-1]], -1).reshape(-1, 4))
        count += m * MARK_J
        return idx

    a = np.linspace(-np.pi / 2, np.pi / 2, MARK_M + 1)
    w = ((np.sin(a) + 1) / 2)[:, None, None]
    for i in range(len(R) - 1):
        lift = MARK_STEP * (len(R) - 2 - i)
        strip((1 - w) * R[i] + w * R[i + 1], np.repeat((lift + MARK_BAND * np.cos(a))[:, None], MARK_J, 1))
    assert lift == 0, "the outline of the mark must sit on the ground plane"
    if "data-window" in open(svg).read():
        return mark_object(verts, faces)
    lift = MARK_STEP * (len(R) - 1)
    a = np.linspace(0, np.pi / 2, MARK_M + 1)[1 if FINISH != "wire" else MARK_M // 2:]
    s = np.sin(a)[:, None]
    rr = np.hypot(*(R[0] - c).T)
    g = (1 - s ** 2) * rr.min() / rr + s ** 2
    idx = strip(c + (s * g)[..., None] * (R[0] - c), np.repeat((lift + MARK_PILLOW * np.cos(a))[:, None], MARK_J, 1))
    verts.append(np.array([[(c[0] - 128) * k, -(lift + MARK_PILLOW) * k, (128 - c[1]) * k]]))
    fan = [(count, int(q), int(r)) for q, r in zip(idx[0], np.roll(idx[0], -1))] if FINISH != "wire" else []
    return mark_object(verts, faces, fan)


def mark_object(verts, faces, fan=()):
    me = bpy.data.meshes.new("mark")
    me.from_pydata(np.concatenate(verts).tolist(), [], np.concatenate(faces).tolist() + list(fan))
    for poly in me.polygons:
        poly.use_smooth = True
    ob = bpy.data.objects.new("mark", me); bpy.context.collection.objects.link(ob)
    finish(ob)
    return ob


def build_orbits(svg):
    text = open(svg).read()
    num = lambda tag, name: float(re.search(rf' {name}="(-?[\d.]+)', tag).group(1))
    left, top, width, height = (float(v) for v in re.search(r'viewBox="([^"]+)"', text).group(1).split())
    k = ORBIT_WIDTH / width * HALF_FRAME / 128.0
    rings = [(num(t, "rx"), num(t, "ry"), math.radians(float(re.search(r"rotate\((-?[\d.]+)", t).group(1))))
             for t in re.findall(r"<ellipse[^>]+>", text)]
    balls = [(num(t, "cx"), num(t, "cy"), num(t, "r")) for t in re.findall(r"<circle[^>]+>", text.split('<g fill="#f5f5f5">')[1])]
    sun = balls[-1]
    cx, cy = sun[0], sun[1]
    dx, dy = cx - left - width / 2, cy - top - height / 2
    ob = None

    def place(x, y, z, tilt):
        c, s = math.cos(tilt), math.sin(tilt)
        return np.stack([(x * c - y * s + dx) * k, -z * k, -(x * s + y * c + dy) * k], -1)

    for rx, ry, tilt in rings:
        t = np.linspace(0, 2 * np.pi, 720, endpoint=False)[:, None]; p = np.linspace(0, 2 * np.pi, 32, endpoint=False)[None]
        lean = ry / rx; deep = math.sqrt(1 - lean * lean)
        r = rx + ORBIT_TUBE * np.cos(p); h = ORBIT_TUBE * np.sin(p)
        flat = r * np.sin(t)
        v = place(r * np.cos(t), flat * lean - h * deep, flat * deep + h * lean, tilt).reshape(-1, 3)
        idx = np.arange(720 * 32).reshape(720, 32); a, b = np.roll(idx, -1, 0), np.roll(idx, -1, 1)
        ob = mark_object([v], [np.stack([idx, a, np.roll(a, -1, 1), b], -1).reshape(-1, 4)])
    for i, (x, y, r) in enumerate(balls):
        x, y = x - cx, y - cy; z = 0.0
        if i < len(rings):
            rx, ry, tilt = rings[i]
            z = math.sqrt(rx * rx - ry * ry) * (y * math.cos(tilt) - x * math.sin(tilt)) / ry
        bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=r * ORBIT_BALL * k, location=((x + dx) * k, -z * k, -(y + dy) * k))
        ob = bpy.context.object
        bpy.ops.object.shade_smooth(); finish(ob)
    return ob


def softbox(i, az, el, ang_w, ang_h, strength, soft, grad):
    a, e = math.radians(az), math.radians(el)
    pos = (DIST * math.sin(a) * math.cos(e), -DIST * math.cos(a) * math.cos(e), DIST * math.sin(e))
    w, h = (2 * DIST * math.tan(math.radians(v / 2)) for v in (ang_w, ang_h))
    bpy.ops.mesh.primitive_plane_add(size=1, location=pos)
    ob = bpy.context.object; ob.name = f"softbox{i}"; ob.scale = (w, h, 1)
    ob.rotation_euler = (ob.location - aim.location).to_track_quat("Z", "Y").to_euler()
    ob.visible_camera = False
    n = 128; t = np.linspace(0, 1, n); edge = np.minimum(t, 1 - t)
    s = max(soft, 1e-3); gap = np.clip(s - edge, 0, None)
    fall = np.clip(1 - np.hypot(gap[:, None], gap[None, :]) / s, 0, 1); fall = fall * fall * (3 - 2 * fall)
    g = (t[None, :] - 0.5) * grad[0] + (t[:, None] - 0.5) * grad[1]; gm = np.abs(g).max()
    if gm > 0:
        fall = fall * (0.675 + 0.325 * g / gm)
    img = bpy.data.images.new(f"fall{i}", n, n, float_buffer=True, is_data=True)
    img.pixels.foreach_set(np.repeat(fall[..., None], 4, 2).astype(np.float32).ravel())
    m = bpy.data.materials.new(f"light{i}"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = strength
    em = nt.nodes.new("ShaderNodeEmission"); out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tex.outputs["Color"], mul.inputs[0]); nt.links.new(mul.outputs[0], em.inputs["Strength"])
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    ob.data.materials.append(m)


sc = bpy.context.scene
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
aim = bpy.data.objects.new("aim", None); bpy.context.collection.objects.link(aim)
ob = build_square() if not MARK else build_orbits(MARK) if "<ellipse" in open(MARK).read() else build_mark(MARK)
ob.rotation_euler = (math.radians(PITCH), 0, math.radians(YAW))
if not ENV:
    for i, L in enumerate(LIGHTS):
        softbox(i, *L)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); bpy.context.collection.objects.link(cam)
cam.data.lens = 135; cam.location = (0, -10.5, 0); cam.rotation_euler = (math.radians(90), 0, 0)
if MARK:
    cam.data.type = "ORTHO"; cam.data.ortho_scale = 2 * HALF_FRAME
sc.camera = cam
world = bpy.data.worlds.new("black"); world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0, 0, 0, 1); sc.world = world
if ENV and FINISH != "wire":
    nt = world.node_tree; bg = nt.nodes["Background"]
    tex = nt.nodes.new("ShaderNodeTexEnvironment"); tex.image = bpy.data.images.load(ENV)
    lp = nt.nodes.new("ShaderNodeLightPath"); mix = nt.nodes.new("ShaderNodeMixRGB"); mix.inputs[2].default_value = (0, 0, 0, 1)
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs[0]); nt.links.new(tex.outputs["Color"], mix.inputs[1]); nt.links.new(mix.outputs[0], bg.inputs["Color"])
    if FINISH == "chrome":
        chrome = bpy.data.materials["chrome"].node_tree.nodes["Principled BSDF"]
        chrome.inputs["Base Color"].default_value = (1, 1, 1, 1); chrome.inputs["Roughness"].default_value = 0.0
sc.render.engine = "CYCLES"; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = False
sc.cycles.max_bounces = 6; sc.cycles.glossy_bounces = 6
try:
    pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "METAL"; pr.get_devices()
    for d in pr.devices:
        d.use = True
    sc.cycles.device = "GPU"
except Exception as ex:
    print("GPU not used:", ex)
sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"
sc.view_settings.exposure = FINISHES[FINISH][3] if FINISH in FINISHES else 0.0
sc.render.use_persistent_data = True
sc.render.resolution_x = sc.render.resolution_y = SIZE; sc.render.resolution_percentage = 100
sc.render.film_transparent = True
if CROP:
    sc.render.use_border = sc.render.use_crop_to_border = True
    sc.render.border_min_x, sc.render.border_min_y, sc.render.border_max_x, sc.render.border_max_y = CROP
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"; sc.render.image_settings.color_depth = "8"
stem, ext = OUT.rsplit(".", 1)
for f in range(FRAMES or 1):
    if FRAMES:
        t = 2 * math.pi * f / FRAMES
        ob.rotation_euler = (math.radians(PITCH) * math.cos(t), 0, math.radians(YAW) * math.sin(t))
    sc.render.filepath = f"{stem}.{f:04d}.{ext}" if FRAMES else OUT
    bpy.ops.render.render(write_still=True)
    print("saved", sc.render.filepath)
