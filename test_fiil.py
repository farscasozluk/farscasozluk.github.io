"""fiil.py ile assets/app.js'teki çekim kurallarının aynı sonucu verdiğini denetler.
Kullanım: python3 test_fiil.py _site/data/sozluk.json"""
import json, subprocess, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fiil import cekim
data = json.load(open(sys.argv[1]))
verbs = [r[11] for r in data['e'] if r[11]]
py = [cekim(dict(zip(['nom', 'inf', 'p', 'pg', 'on', 'neg'], v))) for v in verbs]
py = [[[[n, f] for n, f in rows], list(emir)] for rows, emir in py]
js_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets', 'app.js'), encoding='utf-8').read()
seg = js_src[js_src.index('/* ---------- fiil çekimi'):js_src.index('function conjHTML')]
node = "const esc=s=>s;\n" + seg + "\nconst V=JSON.parse(require('fs').readFileSync(0,'utf8'));process.stdout.write(JSON.stringify(V.map(cekim)));"
out = subprocess.run(['node', '-e', node], input=json.dumps(verbs, ensure_ascii=False), capture_output=True, text=True)
if out.returncode:
    print(out.stderr); sys.exit(1)
js = json.loads(out.stdout)
bad = [(verbs[i], py[i], js[i]) for i in range(len(verbs)) if py[i] != js[i]]
print(f'{len(verbs)} fiil karşılaştırıldı, {len(bad)} fark')
for v, a, b in bad[:5]:
    print(v, a, b, sep='\n  ')
sys.exit(1 if bad else 0)
