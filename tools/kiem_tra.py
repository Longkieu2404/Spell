#!/usr/bin/env python3
"""Kiểm tra âm thanh: cụm từ nào còn thiếu file mp3, và chữ i, y đang trỏ tới file nào.
Chạy:  python tools/kiem_tra.py
"""
import os, sys, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen_audio as g
OUT = g.OUT
idx_path = os.path.join(OUT, 'index.json')
idx = json.load(open(idx_path, encoding='utf-8')) if os.path.exists(idx_path) else {}
P = g.phrases()
miss = [k for k in P if k not in idx or not os.path.exists(os.path.join(OUT, idx[k]))]
print(f'Tổng {len(P)} cụm từ; có file: {len(P) - len(miss)}; THIẾU: {len(miss)}')
for k in ['i', 'y', 'i ngắn', 'i dài', 'ỉn', 'yến']:
    f = idx.get(g.key(k))
    ok = bool(f) and os.path.exists(os.path.join(OUT, f))
    print(f'  {k!r:10} -> đọc là {P.get(g.key(k), "(không có trong danh sách)")!r:12} file: {f or "CHƯA CÓ"} {"(OK)" if ok else "<-- thiếu"}')
if miss: print('Các cụm còn thiếu (tối đa 40):', ', '.join(miss[:40]), '\nHãy chạy tools/tao_am_thanh.bat với khóa API hợp lệ để tạo.')
else: print('Đủ file. Nếu vẫn nghe sai, hãy sửa tools/pronounce.json rồi tạo lại.')

# ---- kiểm tra git: file mp3 đã được commit chưa ----
try:
    st = subprocess.run(['git', 'status', '--porcelain', '--', 'audio'], capture_output=True, text=True, cwd=os.path.dirname(OUT))
    lines = [l for l in st.stdout.splitlines() if l.strip()]
    if st.returncode != 0: print('\nGit: không kiểm tra được (thư mục này chưa phải kho git).')
    elif lines: print(f'\n!!! Có {len(lines)} thay đổi trong thư mục audio CHƯA được commit/push (ví dụ: {lines[0]}). Chạy: git add . && git commit -m "am thanh" && git push')
    else: print('\nGit: thư mục audio đã được commit.')
except Exception: pass
# ---- kiểm tra trên trang web thật: python tools/kiem_tra.py --url https://longkieu2404.github.io/Spell/ ----
if '--url' in sys.argv:
    import requests
    base = sys.argv[sys.argv.index('--url') + 1].rstrip('/') + '/'
    print('\nKiểm tra trên', base)
    try:
        web = requests.get(base + 'audio/index.json', params={'t': os.urandom(3).hex()}, timeout=30).json()
    except Exception as e:
        web = {}; print('  Không tải được audio/index.json trên web:', e)
    for k in ['i', 'y', 'i ngắn', 'i dài']:
        f = web.get(g.key(k))
        if not f: print(f'  {k!r:10} -> index.json TRÊN WEB không có khóa này'); continue
        r = requests.head(base + 'audio/' + f, timeout=30)
        print(f'  {k!r:10} -> {f}: HTTP {r.status_code} {"(OK)" if r.status_code == 200 else "<-- file CHƯA có trên web"}')
