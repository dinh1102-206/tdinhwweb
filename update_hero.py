import re

with open(r'd:\THAY THẾ\Discord-Winter-Voice (2)\Discord-Winter-Voice\client\src\components\Hero.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the specific section with <ProfileStage3D profiles={profiles} />
# We need to find the start of CENTER STAGE CONTROLLER
start_marker = r'\{\/\* ========================================================\s*CENTER STAGE CONTROLLER'
end_marker = r'\{\/\* ========================================================\s*FLOATING ACTION DOCK'

start_idx = re.search(start_marker, content).start()
end_idx = re.search(end_marker, content).start()

new_content = content[:start_idx] + "<ProfileStage3D profiles={profiles} />\n\n      " + content[end_idx:]

# Also add the import at the top
if 'import ProfileStage3D' not in new_content:
    new_content = new_content.replace("import { resolveBackendUrl", "import ProfileStage3D from './ProfileStage3D';\nimport { resolveBackendUrl")

with open(r'd:\THAY THẾ\Discord-Winter-Voice (2)\Discord-Winter-Voice\client\src\components\Hero.jsx', 'w', encoding='utf-8') as f:
    f.write(new_content)
