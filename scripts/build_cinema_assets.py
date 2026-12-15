import os
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_LOVE = os.path.join(ROOT, "assets", "raw", "gemini_embrace_love.jpg")
SPRITE_GAZE = os.path.join(ROOT, "assets", "sprites", "gemini_gaze_color.png")
OUT_DIR = os.path.join(ROOT, "assets", "sprites")


def make_cinema_eyes():
    im = Image.open(RAW_LOVE).convert("RGB")
    w, h = im.size  # 864 x 1152

    # 16:9 widescreen crop centered cleanly on heterochromia eyes, nose & gentle smile
    # Width = 0.62 * w (~536px), Height = width * 9 / 16 (~301px)
    cw = int(round(w * 0.62))
    ch = int(round(cw * 9 / 16))
    x0 = int(round((w - cw) * 0.5))
    y0 = int(round(h * 0.195))
    crop = im.crop((x0, y0, x0 + cw, y0 + ch))

    # High-quality Lanczos upscale to 1920x1080 + crisp anime line sharpening
    hi = crop.resize((1920, 1080), Image.Resampling.LANCZOS)
    hi = hi.filter(ImageFilter.UnsharpMask(radius=1.6, percent=135, threshold=3))

    arr = np.array(hi, dtype=np.float32) / 255.0
    yy, xx = np.mgrid[0:1080, 0:1920].astype(np.float32)
    nx = (xx - 960.0) / 960.0
    ny = (yy - 540.0) / 540.0

    # Smooth edge feathering into midnight void without harsh oval band
    dist_center = np.sqrt((nx * 0.72) ** 2 + (ny * 0.88) ** 2)
    vig = np.clip(1.0 - np.clip((dist_center - 0.42) / 0.62, 0.0, 1.0) ** 1.8, 0.04, 1.0)

    # Detect pink-magenta (left eye) and amber-gold (right eye) luminous iris regions
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    sat = (max_c - min_c) / np.maximum(max_c, 1e-4)
    in_eye_band = (np.abs(ny + 0.02) < 0.28) & (np.abs(nx) < 0.56)
    eye_glow_mask = in_eye_band & (sat > 0.28) & (max_c > 0.35) & ((r > g + 0.08) | (g > b + 0.12))

    # Soften mask edges
    eye_mask_img = Image.fromarray(np.clip(eye_glow_mask * 255, 0, 255).astype(np.uint8), mode="L").filter(
        ImageFilter.GaussianBlur(radius=8)
    )
    eye_boost = (np.array(eye_mask_img, dtype=np.float32) / 255.0)[:, :, None]

    # 1) gemini_eyes_cinema.png: Deep midnight indigo-violet mood with luminous heterochromia eyes
    cinema = arr.copy()
    # Cool moody shadow tint on non-eye skin/hair
    cool_base = np.stack([
        cinema[:, :, 0] * 0.52 + 0.02,
        cinema[:, :, 1] * 0.54 + 0.03,
        cinema[:, :, 2] * 0.72 + 0.08,
    ], axis=2)
    cinema = cool_base * vig[:, :, None]
    # Preserve and super-boost glowing irises
    vivid_eyes = np.clip(arr * 1.24, 0.0, 1.0)
    cinema = cinema * (1.0 - eye_boost * 0.92) + vivid_eyes * (eye_boost * 0.95)
    cinema_u8 = np.clip(cinema * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(cinema_u8, mode="RGB").save(os.path.join(OUT_DIR, "gemini_eyes_cinema.png"))

    # 2) gemini_eyes_crimson.png: High-contrast obsidian manga shadow + burning heterochromia pupils
    gray = 0.299 * r + 0.587 * g + 0.114 * b
    # Darken pale skin while keeping sharp dark ink + glowing hair edge
    dark_manga = np.clip((gray - 0.12) * 0.58, 0.0, 1.0) * vig
    crimson = np.stack([dark_manga * 0.78, dark_manga * 0.80, dark_manga * 1.05], axis=2)
    crimson = crimson * (1.0 - eye_boost * 0.96) + np.clip(arr * 1.32, 0.0, 1.0) * (eye_boost * 0.98)
    crimson_u8 = np.clip(crimson * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(crimson_u8, mode="RGB").save(os.path.join(OUT_DIR, "gemini_eyes_crimson.png"))
    print("OK: gemini_eyes_cinema.png & gemini_eyes_crimson.png")


def make_isolated_blue():
    im = Image.open(SPRITE_GAZE).convert("RGBA")
    arr = np.array(im, dtype=np.float32)
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    # Cold desaturated blue-slate silhouette with subtle rim glow
    out = np.zeros_like(arr)
    out[:, :, 0] = np.clip(lum * 0.42 + 18, 0, 255)
    out[:, :, 1] = np.clip(lum * 0.52 + 28, 0, 255)
    out[:, :, 2] = np.clip(lum * 0.85 + 56, 0, 255)
    out[:, :, 3] = a
    Image.fromarray(out.astype(np.uint8), mode="RGBA").save(os.path.join(OUT_DIR, "gemini_isolated_blue.png"))
    print("OK: gemini_isolated_blue.png")


if __name__ == "__main__":
    make_cinema_eyes()
    make_isolated_blue()
