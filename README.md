# world.execute(me); — Gemini 4K 60fps Code-Rendered MV

<p align="center">
  <img src="docs/cover.jpg" alt="world.execute(me); Cover" width="880" />
</p>

> **原作者 / 监制**：蓝忘羽（Lan Wangyu）  
> **编程与分镜模型**：`Gemini · Antigravity (gemini4neon)`  
> **角色立绘辅助绘制**：`Nano Banana`（仅立绘延展绘制，仓库本身**不含**音频或第三方/AI生成角色立绘文件）  
> **输出规格**：原生 **4K 60fps（3840 × 2160 @ 60Hz，共 12,980 帧）**（含独立 4 秒纯静音光敏警告片头 + 130.000 BPM 音画同步正文）

---

## 🔍 100% 独立原创与透明开源说明

本项目为非商业性质的技术可视化与同人创作实验。从第 1 行音频节拍解析脚本到最后 1 行 FFmpeg 零拷贝 4K 流式合流代码，**均在本地从零独立开发完成**，不复制、不复用任何第三方现成渲染模板或其他 UP 主工程代码：

- **纯代码渲染**：全片所有 3D 几何体（双嵌套八面体、4D 超立方体投影、26×36 曲面 Blinn-Phong + Fresnel 高光茄子/番茄、参数心形圣殿）、动态有机分子链（`Nasunin` 芳香苯环链 ⇄ `Lycopene` 共轭多烯长链）、五千年时代地标（公元 2026 至 3000 BC）、8 导轨玻璃星光隧道、12× 记忆水晶斜斩分裂，以及 1–6 六国文化地标倒计时，全部通过 **HTML5 Canvas 2D API + 数学透视矩阵** 逐帧代码绘制。
- **不包含的文件说明**：为严格尊重音乐原作（Mili）及同人画设（ZipZipPipe）版权，并避免 GitHub 仓库臃肿，本仓库**仅托管完整原创源代码与 3 张低分辨率成品预览图**，已通过 `.gitignore` 严格排除原曲 `.mp3`、480MB 视频 `.mp4`、预解析频谱 `.bin` 及全部角色立绘图像文件。

---

## 🖼️ 成品效果总览

### 全片 16 核心时刻抽帧验收（从 4K60 成品实片抽取）
<p align="center">
  <img src="docs/final_verify_grid.jpg" alt="16 Keyframes Verification Grid" width="900" />
</p>

### 1–6 六国语言倒计时纯代码地域地标（`Ein · Dos · Trois · Ne · Fem · Liu`）
<p align="center">
  <img src="docs/six_tongues_preview.jpg" alt="Six Tongues Regional Landmarks" width="900" />
</p>

---

## 📂 源码架构一览

```text
├── renderer/
│   ├── index.html             # 无头 Canvas 渲染舞台
│   ├── cover.html             # 极简海报封面模板 v1
│   ├── cover-v2.html          # 神明形态极简 4K 封面模板 v2
│   └── js/
│       ├── engine.js          # 高清 DPI/4K 倍率控制、批渲染调度与帧同步导出
│       ├── timeline.js        # 130.000 BPM 精确节拍网格、16 镜头表与双语歌词轴
│       ├── gfx.js             # 3D/4D 投影矩阵、26×36 茄子/番茄+花萼、基础光效原语
│       ├── eras.js            # 公元 2026 AD → 3000 BC 五大历史时代矢量建筑群
│       ├── scenes-part1.js    # Shot 1–6：Antigravity 双界面、4D 超立方体、AC→DC、年代倒流
│       ├── scenes-part2.js    # Shot 7–11：有机分子链、F⇄M、AM→PM、黑历史雨夜、神明降临、隧道 Solo
│       ├── scenes-part3.js    # Shot 12–16：12×记忆水晶、六国地标倒计时、心形圣殿、双模型片尾
│       ├── code-overlay.js    # 实时联动代码编辑器、CLI 输出与复读机/抑郁彩蛋弹幕
│       ├── antigravity-ui.js  # Antigravity 2.0 界面壳、Artifact 卡片与状态胶囊组件
│       └── postfx.js          # 独立 4 秒静音光敏警告、RGB Glitch 切片与双语字幕条
├── scripts/
│   ├── analyze_audio.py       # 提取音频 60fps 频谱、低频冲击与节拍包络数据
│   ├── process_sprites.py     # 立绘透明底洪泛抠图与 2200 点星光粒子坐标采样
│   ├── build_cinema_assets.py # 眼部特写暗化/绯红电影化处理
│   ├── render_video.mjs       # 6 路并发无头 Edge + 零拷贝管道直写 FFmpeg（原生 4K60）
│   ├── patch_intro_4k60.mjs   # 利用 IDR 关键帧无损串联独立 4 秒片头与 4K 正片
│   └── render_cover.mjs       # 极简封面无头渲染导出脚本
├── assets/
│   └── audio-meta.json        # 音频总帧数（12,740）与 60fps 基础元数据
└── docs/                      # README 展示预览图
```

---

## 🛠️ 本地复现步骤（需自备合法音频与素材）

1. **前置依赖**：Node.js v20+、Python 3.10+（`numpy`, `pillow`, `librosa` 或 `ffmpeg`）、Microsoft Edge 及 FFmpeg（含 `libx264` 与 `aac`）。
2. **准备音频**：将正版授权的《world.execute(me);》音频置于 `assets/world-execute-me.mp3`，运行：
   ```bash
   python scripts/analyze_audio.py
   ```
3. **（可选）准备角色立绘**：放入 `assets/raw/` 后执行 `python scripts/process_sprites.py` 生成透明遮罩与 2,200 粒子坐标 JSON（缺失立绘时程序视觉仍可运行代码几何主体）。
4. **导出关键帧检验或渲染原生 4K60 全片**：
   ```bash
   node scripts/render_video.mjs --keyframes   # 几秒导出 18 张关键帧检查
   node scripts/render_video.mjs               # 6 路并行渲染原生 4K 60fps 正片
   node scripts/patch_intro_4k60.mjs           # 附加独立 4 秒纯静音光敏警告片头
   ```

---

## 📜 版权与合规声明

- 原曲《world.execute(me);》版权归原作者 **Mili** 所有；中文区 Gemini 二创设定致敬原画设 **ZipZipPipe**。
- 本仓库源代码遵循 [MIT License](LICENSE) 开源，仅代表代码实现完全原创与技术透明可查；严禁将成片未经授权二传洗稿或冒充原创。
