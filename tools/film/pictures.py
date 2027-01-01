# python3 pictures.py DRAWN IMG: the drawn pictures as the page wants them: NAME.jpg at full size, for sharp screens, and smaller ones named by their width. Needs Pillow.
import glob, os, sys
from PIL import Image

drawn, out = sys.argv[1:3]
for file in sorted(glob.glob(f'{drawn}/*.png')):
    name, im = os.path.splitext(os.path.basename(file))[0], Image.open(file).convert('RGB')
    for wide in [im.width, 1920 if name == 'sky' else 1280, 960 if name == 'sky' else 800]:
        to = f'{out}/{name}-{wide}.jpg'
        im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS).save(to, quality=72 if wide == im.width else 82, optimize=True, progressive=True)
        print(to, os.path.getsize(to) // 1024, 'kB')
    if name == 'sky': im.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652)).save(f'{out}/share.jpg', quality=85, optimize=True)
