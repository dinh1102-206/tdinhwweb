import re
with open(r'd:\THAY THẾ\Discord-Winter-Voice (2)\Discord-Winter-Voice\client\src\components\Features.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace className="glass-panel" style={{ gridColumn: 'span X', ... }}
def replacer(match):
    span_val = match.group(1)
    return f'className="glass-panel bento-span-{span_val}"\n          style={{'

content = re.sub(r'className="glass-panel"\s*style=\{\{\s*gridColumn:\s*\'span (\d+)\',', replacer, content)

with open(r'd:\THAY THẾ\Discord-Winter-Voice (2)\Discord-Winter-Voice\client\src\components\Features.jsx', 'w', encoding='utf-8') as f:
    f.write(content)
