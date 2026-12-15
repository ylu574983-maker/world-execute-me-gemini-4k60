import json
import math
import os
import struct
import subprocess
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MP3_PATH = os.path.join(ROOT, "assets", "world-execute-me.mp3")
OUT_BIN = os.path.join(ROOT, "assets", "audio-60fps.bin")
OUT_META = os.path.join(ROOT, "assets", "audio-meta.json")

FPS = 60
SR = 44100
BPM = 130.0
BEAT = 60.0 / BPM
T0 = 0.23
FFT_SIZE = 2048
BANDS = 32
WAVE_PTS = 64
# Per-frame record: 6 floats (bass, mid, treble, rms, onset, beatPulse) + 32 uint8 bands + 64 int8 wave = 24 + 32 + 64 = 120 bytes
RECORD_FORMAT = "<6f32B64b"
RECORD_SIZE = struct.calcsize(RECORD_FORMAT)


def main():
    cmd = [
        "ffmpeg", "-i", MP3_PATH,
        "-ac", "1", "-ar", str(SR),
        "-f", "s16le", "-loglevel", "error", "pipe:1"
    ]
    raw = subprocess.check_output(cmd)
    samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    duration = len(samples) / SR
    total_frames = int(math.ceil(duration * FPS))

    hann = np.hanning(FFT_SIZE).astype(np.float32)
    freqs = np.fft.rfftfreq(FFT_SIZE, 1.0 / SR)

    # Precompute 32 log-spaced frequency bin ranges between 28 Hz and 16 kHz
    edges = np.geomspace(28.0, 16000.0, BANDS + 1)
    band_masks = []
    for b in range(BANDS):
        mask = (freqs >= edges[b]) & (freqs < edges[b + 1])
        if not np.any(mask):
            idx = int(np.argmin(np.abs(freqs - 0.5 * (edges[b] + edges[b + 1]))))
            mask = np.zeros_like(freqs, dtype=bool)
            mask[idx] = True
        band_masks.append(mask)

    bass_mask = (freqs >= 28.0) & (freqs < 180.0)
    mid_mask = (freqs >= 180.0) & (freqs < 2400.0)
    treble_mask = (freqs >= 2400.0) & (freqs < 14000.0)

    raw_bass = np.zeros(total_frames, dtype=np.float32)
    raw_mid = np.zeros(total_frames, dtype=np.float32)
    raw_treble = np.zeros(total_frames, dtype=np.float32)
    raw_rms = np.zeros(total_frames, dtype=np.float32)
    raw_bands = np.zeros((total_frames, BANDS), dtype=np.float32)
    raw_waves = np.zeros((total_frames, WAVE_PTS), dtype=np.int8)

    hop = SR / FPS
    half_win = FFT_SIZE // 2
    wave_span = int(SR / 30)  # ~1470 samples window for crisp waveform

    for f_idx in range(total_frames):
        center = int(round((f_idx + 0.5) * hop))
        start = center - half_win
        end = start + FFT_SIZE
        if start < 0 or end > len(samples):
            chunk = np.zeros(FFT_SIZE, dtype=np.float32)
            s0 = max(0, start)
            e0 = min(len(samples), end)
            if e0 > s0:
                chunk[s0 - start:e0 - start] = samples[s0:e0]
        else:
            chunk = samples[start:end]

        rms = float(np.sqrt(np.mean(chunk * chunk)))
        raw_rms[f_idx] = rms

        spec = np.abs(np.fft.rfft(chunk * hann)) / (FFT_SIZE * 0.25)
        raw_bass[f_idx] = float(np.mean(spec[bass_mask]))
        raw_mid[f_idx] = float(np.mean(spec[mid_mask]))
        raw_treble[f_idx] = float(np.mean(spec[treble_mask]))

        for b in range(BANDS):
            raw_bands[f_idx, b] = float(np.mean(spec[band_masks[b]]))

        # Time-domain waveform
        ws = max(0, center - wave_span // 2)
        we = min(len(samples), ws + wave_span)
        wslice = samples[ws:we]
        if len(wslice) < 4:
            raw_waves[f_idx] = 0
        else:
            indices = np.linspace(0, len(wslice) - 1, WAVE_PTS).astype(np.int32)
            vals = np.clip(wslice[indices] * 127.0, -127, 127).astype(np.int8)
            raw_waves[f_idx] = vals

    # Normalize & smooth envelopes
    def norm_smooth(arr, attack=0.6, release=0.2):
        p99 = max(1e-5, float(np.percentile(arr, 99.2)))
        normed = np.clip(arr / p99, 0.0, 1.25)
        out = np.zeros_like(normed)
        cur = 0.0
        for i in range(len(normed)):
            v = float(normed[i])
            k = attack if v > cur else release
            cur = cur + (v - cur) * k
            out[i] = min(1.0, cur)
        return out

    bass = norm_smooth(raw_bass, 0.7, 0.22)
    mid = norm_smooth(raw_mid, 0.55, 0.25)
    treble = norm_smooth(raw_treble, 0.65, 0.28)
    rms_s = norm_smooth(raw_rms, 0.55, 0.22)

    band_p99 = max(1e-5, float(np.percentile(raw_bands, 99.0)))
    bands_norm = np.clip(np.power(raw_bands / band_p99, 0.72), 0.0, 1.0)
    # Slight temporal smoothing across frames for silky visualizer motion
    bands_smooth = np.zeros_like(bands_norm)
    for b in range(BANDS):
        bands_smooth[:, b] = norm_smooth(bands_norm[:, b], 0.68, 0.26)
    bands_u8 = np.clip(np.round(bands_smooth * 255.0), 0, 255).astype(np.uint8)

    onset = np.zeros(total_frames, dtype=np.float32)
    beat_pulse = np.zeros(total_frames, dtype=np.float32)
    for f_idx in range(total_frames):
        t = f_idx / FPS
        rel = max(0.0, t - T0)
        phase = (rel / BEAT) % 1.0
        metric = (1.0 - phase) ** 2.6
        diff = max(0.0, float(bass[f_idx]) - (float(bass[f_idx - 1]) if f_idx > 0 else 0.0))
        on = min(1.0, diff * 5.2)
        onset[f_idx] = on
        active_music = 1.0 if rms_s[f_idx] > 0.05 else 0.2
        beat_pulse[f_idx] = min(1.0, (float(bass[f_idx]) * 0.55 + metric * 0.45 + on * 0.3) * active_music)

    with open(OUT_BIN, "wb") as fp:
        for f_idx in range(total_frames):
            packed = struct.pack(
                RECORD_FORMAT,
                float(bass[f_idx]),
                float(mid[f_idx]),
                float(treble[f_idx]),
                float(rms_s[f_idx]),
                float(onset[f_idx]),
                float(beat_pulse[f_idx]),
                *bands_u8[f_idx].tolist(),
                *raw_waves[f_idx].tolist(),
            )
            fp.write(packed)

    meta = {
        "fps": FPS,
        "duration": round(duration, 4),
        "totalFrames": total_frames,
        "recordSize": RECORD_SIZE,
        "bands": BANDS,
        "wavePts": WAVE_PTS,
        "bpm": BPM,
        "t0": T0,
    }
    with open(OUT_META, "w", encoding="utf-8") as fp:
        json.dump(meta, fp, indent=2)

    print(f"OK: duration={duration:.3f}s, frames={total_frames}, binBytes={os.path.getsize(OUT_BIN)}, recordSize={RECORD_SIZE}")


if __name__ == "__main__":
    main()
