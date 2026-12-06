# 视频转码规格

## 成片（作品详情页播放）

```bash
# 1080p
ffmpeg -i in.mov -vf "scale=1920:-2:flags=lanczos" \
  -c:v libx264 -profile:v high -level 4.1 -preset slow -crf 22 \
  -maxrate 6M -bufsize 12M -g 48 -keyint_min 48 -sc_threshold 0 \
  -pix_fmt yuv420p -c:a aac -b:a 128k -ar 48000 -ac 2 \
  -movflags +faststart out-1080.mp4

# 720p
ffmpeg -i in.mov -vf "scale=1280:-2:flags=lanczos" \
  -c:v libx264 -profile:v main -level 4.0 -preset medium -crf 23 \
  -maxrate 3M -bufsize 6M -g 48 -keyint_min 48 -sc_threshold 0 \
  -pix_fmt yuv420p -c:a aac -b:a 96k -ar 48000 -ac 2 \
  -movflags +faststart out-720.mp4
```

## 海报（去黑边后取 16:9）

```bash
# 先用 cropdetect 找内容区
ffmpeg -ss 30 -i in.mov -vf "cropdetect=24:2:0" -frames:v 60 -f null -

# 再按内容区裁切取帧
ffmpeg -ss <dur*0.3> -i in.mov -frames:v 1 \
  -vf "crop=<cw>:<ch>:<cx>:<cy>,scale=1600:-2:flags=lanczos" -q:v 3 out-poster.jpg
```

## hover 雪碧图（36 帧，6×6）

```bash
ffmpeg -i in.mov -vf "fps=36/<duration>,scale=320:-2,tile=6x6" \
  -frames:v 1 -q:v 5 out-sprite.jpg
```

## hero 循环（带音轨，供展开播放）

目标 ≤2.5MB / 12 秒 / 1080p：

```bash
ffmpeg -i in.mp4 -c:v libx264 -profile:v main -level 4.0 -preset slow \
  -crf 26 -maxrate 1.4M -bufsize 2.8M -g 50 -keyint_min 50 \
  -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart hero-loop.mp4
```
