# python3 join.py FRAMES FORMAT OUT.mp4: fades the scenes of scenes.json into each other, and the last into the first, so that the film loops without a join. Needs ffmpeg.
import json, os, subprocess, sys

frames, name, out = sys.argv[1:4]
plan = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scenes.json')))
film, kind = plan['film'], plan['formats'][name]
fps, fade, order = film['fps'], film['fade'], film['order']
cmd, steps = ['ffmpeg', '-y', '-loglevel', 'error'], []
for i, scene in enumerate(order + order[:1]):
    file = f'{frames}/{name}/{scene}'; want = round(plan['scenes'][scene]['seconds'] * fps)
    if os.path.exists(file + '.mkv'): cmd += ['-i', file + '.mkv'] # where the frames were put into one file, as .github/workflows/film.yml does
    else:
        have = len([f for f in os.listdir(file) if f.endswith('.png')])
        if have != want: sys.exit(f'{scene} has {have} frames of {want}')
        cmd += ['-framerate', str(fps), '-i', f'{file}/%04d.png']
    # the first scene comes again at the end, for its first moments only: the film is cut where its fade-in there is over
    steps.append(f'[{i}]format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS' + (f',trim=0:{fade + 0.2}' if i == len(order) else '') + f'[v{i}]')
time, last = 0, 'v0'
for i, scene in enumerate(order, 1):
    time += plan['scenes'][scene]['seconds'] - fade
    steps.append(f'[{last}][v{i}]xfade=transition=fade:duration={fade}:offset={time:.3f}[x{i}]'); last = f'x{i}'
steps.append(f'[{last}]trim=start={fade}:end={time + fade:.3f},setpts=PTS-STARTPTS[o]')
cmd += ['-filter_complex', ';'.join(steps), '-map', '[o]', '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', str(kind['quality']), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True)
print(out, subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'csv=p=0', out], text=True).strip())
