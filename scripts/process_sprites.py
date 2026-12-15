import json
import os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(ROOT, "assets", "raw")
OUT_DIR = os.path.join(ROOT, "assets", "sprites")
os.makedirs(OUT_DIR, exist_ok=True)


def remove_white_bg_floodfill(rgba: np.ndarray, preserve_wings: bool = False) -> np.ndarray:
    """Remove exterior white background via 4-connected BFS from image borders,
    preserving interior white clothing (sleeves, socks, skirt) and translucent wings."""
    h, w, _ = rgba.shape
    alpha = rgba[:, :, 3].copy()

    # Check if image already has meaningful transparency around corners
    corners = [alpha[0, 0], alpha[0, w - 1], alpha[h - 1, 0], alpha[h - 1, w - 1]]
    if max(corners) < 30:
        return rgba

    rgb = rgba[:, :, :3].astype(np.int16)
    max_c = rgb.max(axis=2)
    min_c = rgb.min(axis=2)
    # Near-white and low-chroma candidate background pixels
    white_min = 238 if preserve_wings else 232
    chroma_max = 18 if preserve_wings else 26
    is_white_cand = (rgb[:, :, 0] > white_min) & (rgb[:, :, 1] > white_min) & (rgb[:, :, 2] > white_min) & ((max_c - min_c) < chroma_max)

    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    for x in range(w):
        if is_white_cand[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_white_cand[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_white_cand[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_white_cand[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        if cy > 0 and not visited[cy - 1, cx] and is_white_cand[cy - 1, cx]:
            visited[cy - 1, cx] = True
            q.append((cy - 1, cx))
        if cy + 1 < h and not visited[cy + 1, cx] and is_white_cand[cy + 1, cx]:
            visited[cy + 1, cx] = True
            q.append((cy + 1, cx))
        if cx > 0 and not visited[cy, cx - 1] and is_white_cand[cy, cx - 1]:
            visited[cy, cx - 1] = True
            q.append((cy, cx - 1))
        if cx + 1 < w and not visited[cy, cx + 1] and is_white_cand[cy, cx + 1]:
            visited[cy, cx + 1] = True
            q.append((cy, cx + 1))

    out = rgba.copy()
    new_alpha = np.where(visited, 0, 255).astype(np.uint8)

    # Also punch out enclosed pure-white background holes trapped inside hair curls / ribbons / halo
    hole_min = 245 if preserve_wings else 247
    hole_chroma = 10 if preserve_wings else 10
    hole_mean_min = 252.0 if preserve_wings else 253.0
    min_pts = 40 if preserve_wings else 120
    hole_cand = (~visited) & (rgb[:, :, 0] >= hole_min) & (rgb[:, :, 1] >= hole_min) & (rgb[:, :, 2] >= hole_min) & ((max_c - min_c) <= hole_chroma)
    hole_vis = np.zeros((h, w), dtype=bool)
    for y in range(h):
        for x in range(w):
            if hole_cand[y, x] and not hole_vis[y, x]:
                hq = deque([(y, x)])
                hole_vis[y, x] = True
                pts = []
                while hq:
                    cy, cx = hq.popleft()
                    pts.append((cy, cx))
                    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and hole_cand[ny, nx] and not hole_vis[ny, nx]:
                            hole_vis[ny, nx] = True
                            hq.append((ny, nx))
                if len(pts) >= min_pts:
                    ys_p = [p[0] for p in pts]
                    xs_p = [p[1] for p in pts]
                    vals = rgb[ys_p, xs_p]
                    frac_hi = (vals.min(axis=1) >= 253).mean()
                    avg_chroma = float((vals.max(axis=1) - vals.min(axis=1)).mean())
                    cy_norm = (sum(ys_p) / len(ys_p)) / h
                    cx_norm = (sum(xs_p) / len(xs_p)) / w
                    # Protect eye sclera, chest bodice gem & outer crystalline wing surfaces
                    is_eye_area = (0.18 < cy_norm < 0.27) and (0.41 < cx_norm < 0.59) and (len(pts) < 500)
                    in_upper_wings = preserve_wings and (0.06 < cy_norm < 0.30) and (cx_norm < 0.30 or cx_norm > 0.70)
                    in_chest = preserve_wings and (0.34 < cy_norm < 0.56) and (0.43 < cx_norm < 0.57)
                    if not is_eye_area and not in_upper_wings and not in_chest:
                        if (preserve_wings and vals.mean() >= hole_mean_min and avg_chroma <= 2.95) or (
                            not preserve_wings and frac_hi >= 0.58 and vals.mean() >= hole_mean_min
                        ):
                            new_alpha[ys_p, xs_p] = 0
                            visited[ys_p, xs_p] = True

    # Anti-aliased 1px border softening & white halo defringe
    alpha_img = Image.fromarray(new_alpha, mode="L").filter(ImageFilter.GaussianBlur(radius=0.85))
    soft_alpha = np.minimum(new_alpha, np.array(alpha_img, dtype=np.uint8))

    # Defringe pixels right next to background where brightness is washed out by white matte
    fg_mask = soft_alpha > 200
    border_mask = (soft_alpha > 0) & (soft_alpha <= 200)
    if np.any(border_mask):
        # Shift RGB away from white toward darker interior tone for clean silhouette edges
        factor = np.clip((soft_alpha[border_mask].astype(np.float32) / 200.0), 0.25, 1.0)[:, None]
        out[border_mask, :3] = np.clip(out[border_mask, :3].astype(np.float32) * (0.45 + 0.55 * factor), 0, 255).astype(np.uint8)

    # Also remove faint exterior anti-aliased white fringes adjacent to visited pixels
    dilate_bg = np.zeros_like(visited)
    dilate_bg[1:, :] |= visited[:-1, :]
    dilate_bg[:-1, :] |= visited[1:, :]
    dilate_bg[:, 1:] |= visited[:, :-1]
    dilate_bg[:, :-1] |= visited[:, 1:]
    fringe = dilate_bg & (~visited) & (rgb.mean(axis=2) > 215) & ((max_c - min_c) < 28)
    soft_alpha[fringe] = (soft_alpha[fringe].astype(np.float32) * 0.35).astype(np.uint8)

    out[:, :, 3] = soft_alpha
    return out


def crop_and_resize(img: Image.Image, max_h: int = 1000) -> Image.Image:
    bbox = img.getbbox()
    if bbox:
        pad = 8
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(img.width, bbox[2] + pad)
        y1 = min(img.height, bbox[3] + pad)
        img = img.crop((x0, y0, x1, y1))

    if img.height > max_h:
        ratio = max_h / img.height
        nw = max(1, int(round(img.width * ratio)))
        img = img.resize((nw, max_h), Image.Resampling.LANCZOS)
    return img


def export_sprite_set(name: str, src_path: str, max_h: int = 1000, num_points: int = 2200, preserve_wings: bool = False):
    if not os.path.exists(src_path):
        print(f"SKIP missing: {src_path}")
        return
    im = Image.open(src_path).convert("RGBA")
    arr = np.array(im)
    clean_arr = remove_white_bg_floodfill(arr, preserve_wings=preserve_wings)
    color_img = crop_and_resize(Image.fromarray(clean_arr, mode="RGBA"), max_h=max_h)
    color_img.save(os.path.join(OUT_DIR, f"{name}_color.png"))

    c_arr = np.array(color_img)
    alpha = c_arr[:, :, 3]

    # Pure starlight white silhouette
    white_arr = np.zeros_like(c_arr)
    white_arr[:, :, :3] = 255
    white_arr[:, :, 3] = alpha
    Image.fromarray(white_arr, mode="RGBA").save(os.path.join(OUT_DIR, f"{name}_white.png"))

    # Deep obsidian silhouette
    dark_arr = np.zeros_like(c_arr)
    dark_arr[:, :, 0] = 12
    dark_arr[:, :, 1] = 14
    dark_arr[:, :, 2] = 32
    dark_arr[:, :, 3] = alpha
    Image.fromarray(dark_arr, mode="RGBA").save(os.path.join(OUT_DIR, f"{name}_dark.png"))

    # Stratified sample 2,200 points from opaque region
    ys, xs = np.where(alpha > 140)
    pts = []
    if len(xs) > 0:
        rng = np.random.default_rng(42 + len(name))
        count = min(num_points, len(xs))
        idxs = rng.choice(len(xs), size=count, replace=False)
        w, h = color_img.width, color_img.height
        for idx in idxs:
            y = int(ys[idx])
            x = int(xs[idx])
            r, g, b = int(c_arr[y, x, 0]), int(c_arr[y, x, 1]), int(c_arr[y, x, 2])
            nx = round((x / w) - 0.5, 4)
            ny = round((y / h) - 0.5, 4)
            pts.append([nx, ny, r, g, b])

    with open(os.path.join(OUT_DIR, f"{name}_points.json"), "w", encoding="utf-8") as fp:
        json.dump({
            "width": color_img.width,
            "height": color_img.height,
            "aspect": round(color_img.width / max(1, color_img.height), 4),
            "points": pts,
        }, fp)

    print(f"SPRITE OK [{name}]: {color_img.width}x{color_img.height}, pts={len(pts)}")


def export_eyes_closeup(src_path: str):
    if not os.path.exists(src_path):
        print(f"SKIP missing eyes: {src_path}")
        return
    im = Image.open(src_path).convert("RGBA")
    target_w, target_h = 1920, 1080
    scale = max(target_w / im.width, target_h / im.height)
    nw = int(round(im.width * scale))
    nh = int(round(im.height * scale))
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    x0 = (nw - target_w) // 2
    y0 = (nh - target_h) // 2
    im = im.crop((x0, y0, x0 + target_w, y0 + target_h))
    im.save(os.path.join(OUT_DIR, "gemini_eyes_yandere.png"))
    print(f"EYES OK: {im.width}x{im.height}")


def main():
    candidates = [
        ("gemini_idle", ["gemini_idle.webp", "gemini_idle.png", "gemini_idle.jpg"], 1000),
        ("gemini_male", ["gemini_male.jpg", "gemini_male.png", "gemini_male.webp"], 1000),
        ("gemini_gaze", ["gemini_gaze.jpg", "gemini_gaze.png", "gemini_gaze.webp"], 1020),
        ("gemini_reach", ["gemini_reach.jpg", "gemini_reach.png", "gemini_reach.webp"], 960),
        ("gemini_isolated", ["gemini_isolated.jpg", "gemini_isolated.png", "gemini_isolated.webp"], 900),
        ("gemini_embrace_love", ["gemini_embrace_love.jpg", "gemini_embrace_love.png", "gemini_embrace_love.webp"], 980),
        ("gemini_god", ["gemini_god.jpg", "gemini_god.png", "gemini_god.webp"], 1080),
    ]
    for name, files, mh in candidates:
        for f in files:
            p = os.path.join(RAW_DIR, f)
            if os.path.exists(p):
                export_sprite_set(name, p, max_h=mh, preserve_wings=(name == "gemini_god"))
                break

    for f in ["gemini_eyes_yandere.png", "gemini_eyes_yandere.webp"]:
        p = os.path.join(RAW_DIR, f)
        if os.path.exists(p):
            export_eyes_closeup(p)
            break


if __name__ == "__main__":
    main()
