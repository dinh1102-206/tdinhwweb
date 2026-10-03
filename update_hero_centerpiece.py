import re

with open(r'd:\THAY THẾ\Discord-Winter-Voice (2)\Discord-Winter-Voice\client\src\components\Hero.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Start marker: MASSIVE CENTER HEADLINE
start_marker = r'\{\/\* ========================================================\s*MASSIVE CENTER HEADLINE'
# End marker: FLOATING ACTION DOCK
end_marker = r'\{\/\* ========================================================\s*FLOATING ACTION DOCK'

start_match = re.search(start_marker, content)
end_match = re.search(end_marker, content)

if start_match and end_match:
    start_idx = start_match.start()
    end_idx = end_match.start()
    
    hero_centerpiece_component = """<HeroCenterpiece 
        sideProfiles={profiles} 
        characterImg="/showcase/shiroko_bg_poster.png" 
        onCta={onGetStarted} 
      />\n\n      """
      
    new_content = content[:start_idx] + hero_centerpiece_component + content[end_idx:]
    
    if 'import HeroCenterpiece' not in new_content:
        new_content = new_content.replace("import ProfileStage3D", "import HeroCenterpiece from './HeroCenterpiece';\nimport ProfileStage3D")
        
    with open(r'd:\THAY THẾ\Discord-Winter-Voice (2)\Discord-Winter-Voice\client\src\components\Hero.jsx', 'w', encoding='utf-8') as f:
        f.write(new_content)
else:
    print("Markers not found!")
