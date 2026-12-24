"""Cuts the Chinese and Tamil fonts down to the characters the game uses. Needs fonttools and brotli.
python3 scripts/fonts.py <folder with NotoSansSC-Regular.otf, NotoSansSC-Bold.otf, NotoSansTamil-Regular.ttf, NotoSansTamil-SemiBold.ttf>
Sources: github.com/notofonts/noto-cjk (Sans/SubsetOTF/SC) and github.com/notofonts/notofonts.github.io (fonts/NotoSansTamil/hinted/ttf). Run it again after changing a translation."""
import json, os, subprocess, sys
src, out = sys.argv[1], 'src/ui/fonts'; os.makedirs(out, exist_ok=True)
for lang, files, extra in (('zh', {'noto-sc-400': 'NotoSansSC-Regular.otf', 'noto-sc-600': 'NotoSansSC-Bold.otf'}, '中文日一二三四五六七八九十月年周星期上下午，。：；？！、“”（）…—《》'), ('ta', {'noto-ta-400': 'NotoSansTamil-Regular.ttf', 'noto-ta-600': 'NotoSansTamil-SemiBold.ttf'}, ''.join(chr(c) for c in range(0x0B80, 0x0C00)) + '\u200c\u200d\u25cc')):
    text = ''.join(json.load(open(f'src/i18n/{lang}.json', encoding='utf8')).values()) + extra
    chars = ''.join(sorted(c for c in set(text) if ord(c) > 0x2FF and not 0x1100 <= ord(c) < 0x2E00 or ord(c) in (0x200C, 0x200D, 0x25CC)))
    for name, f in files.items():
        p = f'{out}/{name}.txt'; open(p, 'w', encoding='utf8').write(chars)
        subprocess.run([sys.executable, '-m', 'fontTools.subset', os.path.join(src, f), f'--text-file={p}', '--flavor=woff2', '--layout-features=*', f'--output-file={out}/{name}.woff2'], check=True); os.remove(p)
        print(name, len(chars), 'characters', os.path.getsize(f'{out}/{name}.woff2') // 1024, 'kB')
