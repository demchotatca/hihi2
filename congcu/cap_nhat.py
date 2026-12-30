"""Dựng lại web từ noidung/*.txt, tạo bản md và ghi manifest.txt cho app.
Chạy ở thư mục gốc: python3 congcu/cap_nhat.py
Thêm ảnh: bỏ vào thư mục anh/ rồi chạy lại. App chỉ tải file có mã khác."""
import re, html, hashlib, os, sys, datetime, shutil
sys.path.insert(0, os.path.dirname(__file__))
from hinh import S
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
REPO = 'https://github.com/demchotatca/hihi2'
MON = [('toan','Toán','Con số, chữ x, hình học, lượng giác, đạo hàm, tích phân'),
       ('anh','Tiếng Anh','Từ vựng, 12 thì, câu, phát âm, đọc và viết'),
       ('li','Vật lí','Lực, ánh sáng, điện, sóng, khí, hạt nhân'),
       ('hoa','Hóa học','Nguyên tử, phương trình, acid, base, hữu cơ'),
       ('sinh','Sinh học','Tế bào, cơ thể người, di truyền, tiến hóa, sinh thái')]
def inl(s):
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', html.escape(s, quote=False))
    return re.sub(r'(?<!\*)\*([A-Z][^*$]+)\*', r'<em>\1</em>', s)
def cot(ln): return [c.strip() for c in (' ' + ln[2:] + ' ').split(' | ')]
def fig(n):
    if n == 'bangnhan':
        g = lambda i, j: 'th' if i == 1 or j == 1 else 'td'
        return '<p>Bảng nhân: dóng hàng với cột.</p><table class="nhan">' + '\n'.join('<tr>' + ''.join(f'<{g(i,j)}>{i*j}</{g(i,j)}>' for j in range(1, 10)) + '</tr>' for i in range(1, 10)) + '</table>'
    a, w, h, b = S[n]
    return f'<svg class="h" viewBox="0 0 {w} {h}" style="max-width:{int(w*1.35)}px" role="img" aria-label="{a}">{b}</svg>'
def nap(ma, ten):
    out, md, st, n, dem = [], [f'# {ten}', ''], {'l': 0, 't': 0, 'f': 0}, 0, []
    def shut(k=None):
        for x, e in (('l', '</ul>'), ('t', '</table></div>'), ('f', '</div>')):
            if st[x] and x != k: out.append(e); st[x] = 0; md.append('')
    bai = cap = False
    def het():
        nonlocal bai
        shut()
        if bai: out.append('</div></details>'); bai = False
    for ln in open(f'noidung/{ma}.txt', encoding='utf8').read().splitlines():
        if not ln.strip(): continue
        if ln.startswith('# '):
            het()
            if cap: out.append('</details>')
            i, t, d = ln[2:].split('|'); cap = True; dem.append([i, t, 0])
            out.append(f'<details class="cap" id="{i}" open><summary><h2>{t}</h2><span>{d}</span></summary>'); md += [f'## {t}', '', d, '']
        elif ln.startswith('= '): het(); out.append(f'<h3>{ln[2:]}</h3>'); md += [f'### {ln[2:]}', '']
        elif ln.startswith('## '):
            het(); n += 1; dem[-1][2] += 1; bai = True
            out.append(f'<details class="bai" id="bai-{n}"><summary><h4>Bài {n}. {inl(ln[3:])}</h4></summary><div class="nd">'); md += [f'#### Bài {n}. {ln[3:]}', '']
        elif ln.startswith('- '):
            shut('l')
            if not st['l']: out.append('<ul>'); st['l'] = 1
            out.append(f'<li>{inl(ln[2:])}</li>'); md.append(ln)
        elif ln.startswith('t '):
            shut('t'); c = cot(ln); g = 'td' if st['t'] else 'th'
            md.append('| ' + ' | '.join(c) + ' |')
            if not st['t']: out.append('<div class="scroll"><table>'); st['t'] = 1; md.append('|' + ' --- |' * len(c))
            out.append('<tr>' + ''.join(f'<{g}>{inl(x)}</{g}>' for x in c) + '</tr>')
        elif ln.startswith('f '):
            shut('f')
            if not st['f']: out.append('<div class="ct"><i>Công thức</i>'); st['f'] = 1; md += ['**Công thức**', '']
            out.append(f'<div class="scroll">{inl(ln[2:])}</div>'); md.append('- ' + ln[2:])
        else:
            shut(); k, r = ln[:2], ln[2:]
            if k == 'v ': out.append(f'<p class="vd"><i>Ví dụ</i> {inl(r)}</p>'); md += [f'**Ví dụ:** {r}', '']
            elif k == 'n ': out.append(f'<p class="nho"><i>Nhớ</i> {inl(r)}</p>'); md += [f'**Nhớ:** {r}', '']
            elif k == 's ': out.append(fig(r)); md += [f'(Hình: {S[r][0] if r in S else "bảng nhân từ 1 đến 9"})', '']
            elif k == 'b ':
                q, a = r.split(' || ')
                out.append(f'<div class="bt"><i>Bài tập</i> {inl(q)}<details><summary>Xem đáp án</summary><p>{inl(a)}</p></details></div>'); md += [f'**Bài tập:** {q}', '', f'**Đáp án:** {a}', '']
            else: out.append(f'<p>{inl(ln)}</p>'); md += [ln, '']
    het(); out.append('</details>')
    return '\n'.join(out), '\n'.join(md) + '\n', n, dem
def ghi(p, s):
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True)
    open(p, 'w', encoding='utf8').write(s)
def dau(ten, mota, lop):
    return f'''<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{ten}</title><meta name="description" content="{mota}">
<link rel="icon" href="icon.png"><link rel="stylesheet" href="vendor/katex/katex.min.css"><link rel="stylesheet" href="css/style.css">
</head><body class="{lop}"><main>
'''
SVG0 = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><marker id="m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z"/></marker></defs></svg>'
CUOI = '''</main>
<script src="vendor/katex/katex.min.js"></script><script src="vendor/katex/mhchem.min.js"></script><script src="vendor/katex/auto-render.min.js"></script><script src="js/app.js"></script>
</body></html>
'''
ds, tong = [], 0
for ma, ten, mota in MON:
    than, md, n, dem = nap(ma, ten); tong += n; ds.append((ma, ten, mota, n))
    menu = '<nav class="mon"><a href="index.html">Khoa học</a>' + ''.join(f'<a href="{m}.html"{" aria-current=page" if m == ma else ""}>{t}</a>' for m, t, _ in MON) + '</nav>'
    cap = ''.join(f'<a href="#{i}">{t} ({c} bài)</a>' for i, t, c in dem)
    ghi(f'{ma}.html', dau(ten + ' 3 cấp', f'{ten} từ lớp 1 đến lớp 12: {mota}', ma) + f'{menu}\n<h1>{ten}</h1>\n<p>{n} bài. Bấm vào tên bài để mở, bấm lần nữa để thu gọn.</p>\n<nav>{cap}</nav>\n<div class="nut"><button id="mo" type="button">Mở hết các bài</button><button id="dong" type="button">Thu gọn hết</button></div>\n{SVG0}\n{than}\n' + CUOI)
    ghi(f'md/{ma}.md', md)
ghi('index.html', dau('Khoa học', 'Tài liệu 5 môn từ lớp 1 đến lớp 12: Toán, Tiếng Anh, Vật lí, Hóa học, Sinh học', 'nha') + f'<header><img src="icon.png" alt="" width="72" height="72"><div><h1>Khoa học</h1><p>{tong} bài của 5 môn, từ lớp 1 đến lớp 12.</p></div></header>\n<div class="ds">' + '\n'.join(f'<a class="{m}" href="{m}.html"><strong>{t}</strong><span>{d}</span><small>{n} bài</small></a>' for m, t, d, n in ds)
    + f'</div>\n<h2>Tải app Android</h2>\n<p>App tự tải bài về máy và xem được khi không có mạng. Lần sau chỉ tải phần có thay đổi.</p>\n<p><a class="tai" href="{REPO}/raw/main/tai/KhoaHoc.apk">Tải KhoaHoc.apk</a></p>\n<h2>Bản chữ cho AI đọc</h2>\n<p>' + ', '.join(f'<a href="md/{m}.md">{t}</a>' for m, t, _, _ in ds) + '</p>\n</main></body></html>\n')
RAW = REPO.replace('github.com', 'raw.githubusercontent.com') + '/main'
ghi('llms.txt', '# Khoa học\n\n> Tài liệu 5 môn từ lớp 1 đến lớp 12 bằng tiếng Việt. Công thức viết bằng LaTeX trong dấu $.\n\n## Nội dung\n\n' + ''.join(f'- [{t}]({RAW}/md/{m}.md): {d} ({n} bài)\n' for m, t, d, n in ds))
# Keep the original science pages and their relative links in their own menu entry.
os.makedirs('khoahoc', exist_ok=True)
for name in ['index.html','toan.html','anh.html','li.html','hoa.html','sinh.html','icon.png','llms.txt']:
    shutil.copy2(name, os.path.join('khoahoc', name))
for name in ['css','js','vendor','md']:
    shutil.copytree(name, os.path.join('khoahoc', name), dirs_exist_ok=True)
if os.path.exists('congcu/menu.html'):
    shutil.copy2('congcu/menu.html', 'index.html')
# ---- manifest: moi dong la "sha256 kich_thuoc duong_dan" ----
BO = {'.git', '.github', 'app', 'tai', 'noidung', 'congcu', 'tests', '__pycache__'}; BOF = {'manifest.txt', 'README.md', 'THAYDOI.md', '.gitignore', '.nojekyll'}
def doc():
    cu, v = {}, 0
    if os.path.exists('manifest.txt'):
        for l in open('manifest.txt', encoding='utf8'):
            if l.startswith('#phienban'): v = int(l.split()[1])
            elif l[0] != '#': h, k, p = l.rstrip('\n').split(' ', 2); cu[p] = h
    return cu, v
cu, v = doc(); moi = {}
for g, d, f in os.walk('.'):
    d[:] = [x for x in d if not (g == '.' and x in BO) and x != '__pycache__']
    for x in f:
        p = os.path.relpath(os.path.join(g, x), '.').replace(os.sep, '/')
        if p not in BOF: b = open(p, 'rb').read(); moi[p] = (hashlib.sha256(b).hexdigest(), len(b))
them = sorted(set(moi) - set(cu)); xoa = sorted(set(cu) - set(moi)); sua = sorted(p for p in moi if p in cu and cu[p] != moi[p][0])
if them or sua or xoa:
    v += 1; tt = f'thêm {len(them)}, sửa {len(sua)}, xóa {len(xoa)} file'; ngay = datetime.date.today().isoformat()
    ghi('manifest.txt', f'#phienban {v}\n#ngay {ngay}\n#thaydoi {tt}\n' + ''.join(f'{moi[p][0]} {moi[p][1]} {p}\n' for p in sorted(moi)))
    old = open('THAYDOI.md', encoding='utf8').read().split('\n', 2)[2] if os.path.exists('THAYDOI.md') else ''
    ghi('THAYDOI.md', f'# Các lần cập nhật\n\n## Bản {v} ({ngay})\n\nTổng: {tt}.\n\n' + ''.join(f'- {n}: `{p}`\n' for n, l in (('Thêm', them), ('Sửa', sua), ('Xóa', xoa)) for p in l) + '\n' + old)
print('Bản', v, '|', len(them), 'thêm', len(sua), 'sửa', len(xoa), 'xóa |', tong, 'bài', [(d[1], d[3]) for d in ds], '|', sum(x[1] for x in moi.values())//1024, 'KB')
