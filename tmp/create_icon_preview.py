from pathlib import Path
import sqlite3, base64, csv, html, hashlib
from PIL import Image

source = Path(r'C:\Users\DELL\Downloads\SchemeSathi_40_Poster_Icon_Files\icons')
out = Path('output/scheme-icon-preview')
out.mkdir(parents=True, exist_ok=True)
dbpath = Path('backend/data/schemesaathi.sqlite3').resolve()
with sqlite3.connect(dbpath.as_uri() + '?mode=ro', uri=True) as db:
    records = db.execute('SELECT id, name, state FROM schemes ORDER BY id').fetchall()
descriptions = [
    'Older man with walking stick', 'Farmer holding grain in a field',
    'Mother with schoolgirl', 'Lit oil lamp', 'Blue passenger bus',
    'Hospital building with red cross', 'Woman beside rupee money bag',
    'Young person holding a document', 'School building', 'Plate of food and glass of water',
    'Swaddled infant', 'Family held in protective hands', 'Fishing boat',
    'House with lightning bolt', 'Loom with woven cloth', 'Scissors and comb',
    'Family inside shield', 'Farmer with crops', 'Mother and child reading',
    'Graduation cap and books', 'Pink passenger bus', 'LPG cylinder',
    'House and light bulb', 'Heart with medical cross in hands', 'Farmer with grain',
    'Crop inside shield', 'House with red roof', 'Family across generations',
    'Older couple', 'Wedding rings', 'Wedding couple', 'Young person with laptop',
    'Family under umbrella', 'Electricity transmission tower',
    'Person using wheelchair beside standing figure', 'Graduation cap and books',
    'Graduation cap and diploma', 'Person using wheelchair beside standing figure',
    'Woman and child with food bowl', 'Woman in sari',
]
uncertain = {2,3,5,6,7,8,11,12,14,17,18,19,20,21,23,24,25,26,28,29,30,31,33,34,35,36,37,38,39,40}
files = sorted(p for p in source.iterdir() if p.is_file())
assert len(files) == len(records) == len(descriptions) == 40
rows = []
for p, (id_, name, state), desc in zip(files, records, descriptions):
    number = int(p.name[:2])
    assert number == id_, 'Review IDs manually'
    slug = p.stem[3:]
    folder = 'andhra-pradesh' if state == 'Andhra Pradesh' else 'telangana'
    path = f'{folder}/{slug}.webp'
    rows.append((id_, name, state, p.name, desc, path, 'Confirm' if id_ in uncertain else 'Visual match', p))
with (out / 'mapping.csv').open('w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f)
    w.writerow(['Local scheme ID','Scheme name','State','Original filename','Visual description','Proposed path within scheme-assets','Review'])
    w.writerows(r[:-1] for r in rows)
esc = html.escape
parts = ['''<!doctype html><html lang="en"><meta charset="utf-8"><title>Scheme icon mapping review</title>
<style>body{font:15px system-ui;margin:24px;color:#172033}table{border-collapse:collapse;width:100%}td,th{border:1px solid #cbd5e1;padding:10px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#e2e8f0}img{width:286px;max-width:100%;height:auto}code{font-size:12px} .confirm{color:#92400e}</style>
<h1>Scheme icon mapping review</h1><p>Proposed mappings using local database IDs. Confirm these against the cloud database before any write. Images are embedded originals. Proposed paths are relative to the existing scheme-assets bucket. Confirm marks artwork that does not uniquely establish the scheme.</p>
<table><thead><tr><th>ID / scheme / state</th><th>Original preview</th><th>Original filename / visual description</th><th>Proposed storage path</th><th>Review</th></tr></thead><tbody>''']
for id_, name, state, filename, desc, path, status, p in rows:
    data = base64.b64encode(p.read_bytes()).decode('ascii')
    parts.append(f'<tr><td>{id_} · {esc(name)}<br>{esc(state)}</td><td><img alt="{esc(desc)}" src="data:image/png;base64,{data}"></td><td>{esc(filename)}<br>{esc(desc)}</td><td><code>{esc(path)}</code></td><td>{status}</td></tr>')
parts.append('</tbody></table></html>')
(out / 'index.html').write_text('\n'.join(parts), encoding='utf-8')
