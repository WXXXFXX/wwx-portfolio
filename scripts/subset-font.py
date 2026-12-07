#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
重新生成中文字体子集。

为什么需要它：
  @fontsource/noto-serif-sc 的 600.css 有 101 个 @font-face 分片、约 103KB CSS；
  完整字体 1494KB。本站实际只用 836 个汉字 + 标点，
  子集化后是 154KB 单文件，CSS 从 280KB 降到 42KB。

什么时候要重跑：
  往 src/ 里加了新的中文文案（尤其是生僻字），页面出现"豆腐块"时。

用法：
  export PATH="/d/DSH工作目录/.tools/bin:$PATH"
  python3 scripts/subset-font.py

前置依赖：
  python3 -m pip install fonttools brotli
"""
import io
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(
    ROOT,
    "node_modules/@fontsource/noto-serif-sc/files/"
    "noto-serif-sc-chinese-simplified-600-normal.woff2",
)
OUT_DIR = os.path.join(ROOT, "public/fonts")
OUT = os.path.join(OUT_DIR, "noto-serif-sc-subset.woff2")

# 额外字符：标点 + 数字 + 字母
EXTRA = (
    "，。、；：？！「」『』（）《》〈〉—…·～"
    "0123456789"
    "abcdefghijklmnopqrstuvwxyz"
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
)


def collect_chars():
    chars = set()
    for base in ("src",):
        for dirpath, _, filenames in os.walk(os.path.join(ROOT, base)):
            for fn in filenames:
                if not fn.endswith((".astro", ".ts", ".css", ".md")):
                    continue
                text = io.open(
                    os.path.join(dirpath, fn), encoding="utf-8", errors="ignore"
                ).read()
                for ch in text:
                    if "\u4e00" <= ch <= "\u9fff":
                        chars.add(ch)
    return "".join(sorted(chars)) + EXTRA


def main():
    if not os.path.isfile(SRC):
        print(f"找不到源字体: {SRC}")
        print("先运行: pnpm install")
        return 1

    os.makedirs(OUT_DIR, exist_ok=True)
    text = collect_chars()
    print(f"收集到 {len(text)} 个字符")

    cmd = [
        sys.executable, "-m", "fontTools.subset", SRC,
        f"--text={text}",
        "--flavor=woff2",
        "--layout-features=kern,liga,calt",
        "--no-hinting",
        "--desubroutinize",
        f"--output-file={OUT}",
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print("子集化失败:")
        print(result.stderr[-1000:])
        return 1

    orig = os.path.getsize(SRC) / 1024
    new = os.path.getsize(OUT) / 1024
    print(f"完成: {orig:.0f}KB -> {new:.0f}KB (省 {100 - new / orig * 100:.0f}%)")
    print(f"输出: {OUT}")
    print("下一步: pnpm build")
    return 0


if __name__ == "__main__":
    sys.exit(main())
