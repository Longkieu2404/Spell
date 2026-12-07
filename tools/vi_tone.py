import unicodedata as ud
TONES={'\u0301':'sắc','\u0300':'huyền','\u0309':'hỏi','\u0303':'ngã','\u0323':'nặng'}
def split_tone(w):
    d=ud.normalize('NFD',w.lower()); t=''; o=''
    for ch in d:
        if ch in TONES: t=ch
        else: o+=ch
    return ud.normalize('NFC',o), t
def add_tone(base,t):
    if not t: return base
    d=ud.normalize('NFD',base)
    # đặt dấu: ưu tiên nguyên âm có dấu phụ (ă â ê ô ơ ư), nếu không theo quy tắc cơ bản
    idx=[i for i,c in enumerate(d) if ud.normalize('NFC',c) in 'aăâeêioôơuưy' and c.isalpha()]
    # gom ký tự + dấu phụ
    groups=[]
    for i,c in enumerate(d):
        if c.isalpha(): groups.append([c])
        else: groups[-1].append(c)
    V='aăâeêioôơuưy'
    vi=[k for k,g in enumerate(groups) if ud.normalize('NFC',''.join(g))[0] in V]
    # bỏ u của qu, i của gi
    s=''.join(g[0] for g in groups)
    if s.startswith('qu') and len(vi)>1 and vi[0]==1: vi=vi[1:]
    if s.startswith('gi') and len(vi)>1 and vi[0]==1: vi=vi[1:]
    if not vi: return base
    spec=[k for k in vi if len(groups[k])>1]
    if spec: k=spec[-1]
    elif len(vi)==1: k=vi[0]
    elif len(vi)==2:
        # có phụ âm cuối -> nguyên âm thứ 2 ; không -> nguyên âm đầu (trừ oa, oe, uy)
        endc=any(g[0] not in V for g in groups[vi[1]+1:])
        pair=s[vi[0]:vi[1]+1]
        k=vi[1] if endc or pair in('oa','oe','uy','ua') and False else vi[0]
        if pair in('oa','oe','uy'): k=vi[1]
    else: k=vi[1]
    groups[k].append(t)
    return ud.normalize('NFC',''.join(''.join(g) for g in groups))
