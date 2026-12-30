"""Portable 52-second renovation film renderer. No network access needed."""
import hashlib, json, shutil, subprocess, sys, tempfile
from pathlib import Path
from argparse import ArgumentParser

tool = Path(__file__).resolve().parents[1]
cli = ArgumentParser()
cli.add_argument('action', choices=['doctor','verify','render','proof','install'])
cli.add_argument('project', type=Path, nargs='?', default=tool.parent/'project')
args = cli.parse_args()
project = args.project.resolve()
if args.action == 'install':
    import os
    dest = Path(os.environ.get('CODEX_HOME', Path.home()/'.codex'))/'skills'/tool.name
    if dest.exists():
        sys.exit(f'已存在，請先備份移出再安裝 {dest}')
    shutil.copytree(tool, dest, ignore=shutil.ignore_patterns('__pycache__','.git'))
    print('已安裝，請重開 Codex',dest)
    sys.exit()
missing = [name for name in ('g++','ffmpeg','ffprobe') if not shutil.which(name)]
if args.action == 'doctor':
    print('Python',sys.version.split()[0], '缺少重製工具',missing or '無')
    print('專案',project,'可用' if (project/'manifest.json').is_file() else '仍需匯入私人專案包')
    sys.exit()
if not (project/'manifest.json').is_file():
    sys.exit('找不到 manifest.json。請指定已解壓縮的 project 資料夾。')
if args.action=='verify':
    for name,digest in json.loads((project/'manifest.json').read_text()).items():
        path=(project/name).resolve()
        if project not in path.parents or not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest()!=digest:
            sys.exit('檔案已變更或遺失 '+name)
    print('原始專案比對成功')
    sys.exit()
if missing:
    sys.exit('請使用 Docker 或安裝 '+', '.join(missing))
out=project/'output'
out.mkdir(exist_ok=True)
proof=args.action=='proof'
target=out/('proof.jpg' if proof else 'render.mp4')
if target.exists():
    sys.exit('請先將既有輸出改名 '+str(target))
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    work=root/'work'
    work.mkdir()
    for i in range(8):
        src=project/'assets'/(str(i)+('.webp' if i==4 else '.png'))
        dst=work/(str(i)+'.bin')
        subprocess.run(['ffmpeg','-nostdin','-v','error','-i',src,'-frames:v','1','-pix_fmt','rgb24','-f','rawvideo',dst],check=True)
        if dst.stat().st_size != (29491200 if i==4 else 4718592):
            sys.exit('素材大小錯誤 '+str(src))
    ids=(project/'overlays/times').read_text().split()
    if len(ids)!=1248 or any(not i.isdigit() or int(i)>=29 for i in ids):
        sys.exit('字幕索引異常')
    (work/'times').write_text(' '.join(ids))
    for prefix,count,size in [('head',3,1728000),('words',29,2419200)]:
        for i in range(count):
            name=prefix+str(i)
            src=project/'overlays'/name
            if src.stat().st_size!=size:
                sys.exit('字幕圖層異常 '+name)
            shutil.copyfile(src,work/name)
    exe=root/'film'
    subprocess.run(['g++','-std=c++17','-O3','-fopenmp','-ffast-math',tool/'engine/film.cpp','-o',exe],check=True)
    dest=root/target.name
    cmd=['ffmpeg','-nostdin','-v','error','-stats','-f','rawvideo','-pix_fmt','rgb24','-s','270x480' if proof else '1080x1920','-r','24','-i','-']
    if proof:
        cmd+=['-vf','scale=135:240,tile=8x7','-frames:v','1','-q:v','2']
    else:
        cmd+=['-i',project/'assets/mix.m4a','-map','0:v','-map','1:a','-vf','unsharp=5:5:0.38:3:3:0','-c:v','libx264','-crf','16','-preset','veryfast','-threads','5','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart']
    with subprocess.Popen([exe]+(['proof'] if proof else []),cwd=root,stdout=subprocess.PIPE) as proc:
        try:
            subprocess.run(cmd+[dest],stdin=proc.stdout,check=True)
        finally:
            proc.stdout.close()
        if proc.wait()!=0:
            sys.exit('產生畫格失敗')
    if not proof:
        streams=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',dest]))['streams']
        if len(streams)!=2 or streams[0].get('nb_frames')!='1248' or streams[1]['codec_type']!='audio' or abs(float(streams[1]['duration'])-52)>.05:
            sys.exit('畫格或音軌長度不符')
    with dest.open('rb') as f,target.open('xb') as g:
        shutil.copyfileobj(f,g)
    print('已輸出',target)
