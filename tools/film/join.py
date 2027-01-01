# python3 join.py DIR FPS_IN FPS_OUT W H FADE OUT crf scene... : fades each scene into the next and the last into the first, so the film loops without a join
import sys,glob,subprocess
d,fi,fo,W,H,f,out,crf,*S=sys.argv[1:];fi=float(fi);f=float(f);cmd=['ffmpeg','-y','-loglevel','error'];fl=[];L=[]
for s in S: L.append(len(glob.glob(f'{d}/{s}/*.png'))/fi)
for s in S+[S[0]]: cmd+=['-framerate',str(fi),'-i',f'{d}/{s}/%04d.png']
smooth=f'minterpolate=fps={fo}:mi_mode=mci:mc_mode=aobmc:vsbmc=1,' if fi<float(fo) else ''
tr=L+[f*1.0+0.0]
for i in range(len(S)+1): fl.append(f'[{i}]scale={W}:{H}:flags=lanczos,{smooth}fps={fo},format=yuv420p,settb=AVTB,setpts=PTS-STARTPTS'+(f',trim=0:{f+0.2}' if i==len(S) else '')+f'[v{i}]')
# the real length after interpolation can be a little short, so joins are measured a hair early
t=0;last='v0'
for i in range(1,len(S)+1):
    t+=tr[i-1]-f-(0.25 if smooth else 0); n=f'x{i}'; fl.append(f'[{last}][v{i}]xfade=transition=fade:duration={f}:offset={t:.3f}[{n}]'); last=n
fl.append(f'[{last}]trim=start={f}:end={t+f:.3f},setpts=PTS-STARTPTS[o]')
cmd+=['-filter_complex',';'.join(fl),'-map','[o]','-an','-c:v','libx264','-preset','slow','-crf',crf,'-pix_fmt','yuv420p','-movflags','+faststart',out]
subprocess.run(cmd,check=True);print(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration,size','-of','csv=p=0',out]).decode())
