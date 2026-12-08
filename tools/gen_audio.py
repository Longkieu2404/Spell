#!/usr/bin/env python3
"""Tạo file âm thanh mp3 bằng Google Cloud Text-to-Speech cho toàn bộ nội dung của ứng dụng.
Cách dùng (xem README):
  pip install requests
  export GOOGLE_TTS_API_KEY="khóa-của-bạn"        # Windows PowerShell: $env:GOOGLE_TTS_API_KEY="..."
  python tools/gen_audio.py --dry-run             # chỉ đếm số cụm từ và số ký tự
  python tools/gen_audio.py --show ac,at,an       # xem chữ sẽ được đọc
  python tools/gen_audio.py --limit 20            # nghe thử 20 file đầu
  python tools/gen_audio.py                       # tạo toàn bộ (chạy lại sẽ bỏ qua file đã có)
"""
import os, sys, json, re, hashlib, time, argparse, base64, unicodedata as ud
from concurrent.futures import ThreadPoolExecutor
from xml.sax.saxutils import escape
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vi_tone import add_tone, split_tone
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'audio')

def load():
    d = {}
    for line in open(os.path.join(ROOT, 'js', 'data.js'), encoding='utf-8'):
        m = re.match(r'window\.(\w+(?:\.\w+)?)=(.*);\s*$', line)
        if m: d[m.group(1)] = json.loads(m.group(2))
    return d['DATA'], d['EXTRA'], d.get('EXTRA.sound', {})

def key(t): return ud.normalize('NFC', t).lower().strip()

def phrases():
    D, X, sound = load(); P = set()
    for c in D['cons']:
        for r in c['rows']:
            for i, s in enumerate(r['t']):
                if r['has'][i]: P.add(s)
            P.add(r['v'])
    P.update(sound.values())
    for l in X['letters'] + X['digraphs']: P.add(l['n']); P.update(x.strip() for x in l['w'].split(' / '))
    P.update(X['v10']); P.update(['ă', 'â'])
    for row in X['vt']: P.update(row)
    for t in X['tones']: P.update([t['n'], t['ex']])
    for r in D['rhymes']: P.add(r['r']); P.update(r['w'])
    P.update(['Hoan hô! Bé giỏi quá!', 'Thử lại nhé', 'Chưa đúng, bé thử lại nhé'])
    keys = sorted({key(p) for p in P if p.strip()})
    spoken = {k: k for k in keys}
    # Vần kết thúc bằng c, ch, p, t chỉ tồn tại với dấu sắc/nặng; nếu không giọng đọc sẽ đánh vần từng chữ cái.
    for r in D['rhymes']:
        k = key(r['r'])
        if re.search(r'(c|ch|p|t)$', k) and not split_tone(k)[1]: spoken[k] = add_tone(k, '\u0301')
    ov = os.path.join(ROOT, 'tools', 'pronounce.json')   # sửa tay cách đọc: {"ac": "ác"}
    if os.path.exists(ov):
        for k, v in json.load(open(ov, encoding='utf-8')).items():
            if k.startswith('_'): continue
            if key(k) in spoken: spoken[key(k)] = v
            else: print(f'!!! CẢNH BÁO: "{k}" không có trong danh sách nên BỊ BỎ QUA. Chạy: python tools/gen_audio.py --list để xem các chữ hợp lệ.')
    return spoken

def synth(text, a, session):
    body = {'input': {'ssml': f'<speak><prosody rate="{a.rate}">{escape(text)}</prosody></speak>'} if not a.plain else {'text': text},
            'voice': {'languageCode': 'vi-VN', 'name': a.voice},
            'audioConfig': {'audioEncoding': 'MP3', 'sampleRateHertz': 24000, 'pitch': a.pitch}}
    url = 'https://texttospeech.googleapis.com/v1/text:synthesize'
    for n in range(6):
        r = session.post(url, params={'key': a.key}, json=body, timeout=60)
        if r.status_code == 200: return base64.b64decode(r.json()['audioContent'])
        if r.status_code in (429, 500, 503): time.sleep(2 ** n); continue
        raise SystemExit(f'Lỗi {r.status_code}: {r.text[:400]}')
    raise SystemExit('Quá số lần thử lại')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voice', default='vi-VN-Neural2-A', help='vi-VN-Neural2-A/D, vi-VN-Wavenet-A/B/C/D, vi-VN-Standard-A/B/C/D')
    ap.add_argument('--rate', default='0.8', help='tốc độ đọc (0.25 - 4.0), chậm cho trẻ nhỏ')
    ap.add_argument('--pitch', type=float, default=0.0)
    ap.add_argument('--plain', action='store_true', help='không dùng SSML')
    ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--workers', type=int, default=4)
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--list', action='store_true', help='ghi danh sách mọi cụm từ vào tools/danh_sach_cum_tu.txt')
    ap.add_argument('--show', default='', help='xem chữ sẽ được đọc, ví dụ: --show ac,at,an')
    ap.add_argument('--clean', action='store_true', help='xóa file mp3 không còn được dùng')
    a = ap.parse_args()
    P = phrases()
    print(f'{len(P)} cụm từ, {sum(len(v) for v in P.values())} ký tự')
    if a.list:
        open(os.path.join(ROOT,'tools','danh_sach_cum_tu.txt'),'w',encoding='utf-8').write('\n'.join(f'{k} -> {v}' for k,v in P.items())); print('Đã ghi tools/danh_sach_cum_tu.txt'); return
    if a.show:
        for k in a.show.split(','): print(f'  {k} -> đọc là: {P.get(key(k), "(không có trong danh sách)")}')
    if a.dry_run or a.show and not a.limit and not os.environ.get('GOOGLE_TTS_API_KEY'): return
    a.key = os.environ.get('GOOGLE_TTS_API_KEY')
    if not a.key: sys.exit('Chưa đặt biến môi trường GOOGLE_TTS_API_KEY')
    import requests
    os.makedirs(OUT, exist_ok=True)
    idx_path = os.path.join(OUT, 'index.json')
    idx = json.load(open(idx_path, encoding='utf-8')) if os.path.exists(idx_path) else {}
    todo = []
    idx = {}
    for p, sp in P.items():
        f = hashlib.sha1(f'{a.voice}|{a.rate}|{a.pitch}|{sp}'.encode()).hexdigest()[:12] + '.mp3'
        if os.path.exists(os.path.join(OUT, f)): idx[p] = f
        else: todo.append((p, f, sp))
    if a.limit: todo = todo[:a.limit]
    print(f'Cần tạo {len(todo)} file')
    s = requests.Session(); done = 0
    def work(x):
        p, f, sp = x
        open(os.path.join(OUT, f), 'wb').write(synth(sp, a, s)); return p, f
    with ThreadPoolExecutor(a.workers) as ex:
        for p, f in ex.map(work, todo):
            idx[p] = f; done += 1
            if done % 50 == 0:
                print(f'  {done}/{len(todo)}'); json.dump(idx, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump(idx, open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    if a.clean:
        used = set(idx.values())
        for fn in os.listdir(OUT):
            if fn.endswith('.mp3') and fn not in used: os.remove(os.path.join(OUT, fn))
    print('Xong. Đã ghi audio/index.json')
if __name__ == '__main__': main()
