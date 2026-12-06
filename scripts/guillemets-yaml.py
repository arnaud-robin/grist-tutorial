"""Quotes YAML plain values that contain ': ' or ' #' (French typography puts a
space before colons, which YAML reads as a new key). Usage: python3 scripts/guillemets-yaml.py fichier.yaml…"""
import re, sys
pat = re.compile(r'^(\s*(?:-\s+)?)([\w][\w-]*):\s+(.+)$')
for f in sys.argv[1:]:
    out, changed = [], 0
    for line in open(f, encoding='utf-8').read().split('\n'):
        m = pat.match(line)
        if m and m.group(3)[0] not in '"\'|>[{&*!' and (': ' in m.group(3) or ' #' in m.group(3) or m.group(3).endswith(':')):
            v = m.group(3).replace('\\', '\\\\').replace('"', '\\"')
            line = f'{m.group(1)}{m.group(2)}: "{v}"'
            changed += 1
        out.append(line)
    open(f, 'w', encoding='utf-8').write('\n'.join(out))
    if changed: print(f'{f}: {changed} valeur(s) mise(s) entre guillemets')
