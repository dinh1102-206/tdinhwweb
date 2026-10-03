import re
import os

def process_file(filepath, css_filepath, prefix):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    css_classes = []
    class_counter = 1
    
    out_content = ""
    idx = 0
    while idx < len(content):
        match = re.search(r'style=\{\{', content[idx:])
        if not match:
            out_content += content[idx:]
            break
            
        start_idx = idx + match.start()
        out_content += content[idx:start_idx]
        
        brace_count = 0
        end_idx = -1
        for i in range(start_idx + 7, len(content)):
            if content[i] == '{':
                brace_count += 1
            elif content[i] == '}':
                if brace_count == 0:
                    if i + 1 < len(content) and content[i+1] == '}':
                        end_idx = i + 1
                        break
                else:
                    brace_count -= 1
                    
        if end_idx != -1:
            style_content = content[start_idx+8:end_idx-1]
            
            if '?' in style_content or '`' in style_content or '$' in style_content or 'activeProfile' in style_content or 'isActive' in style_content or 'tilt' in style_content or 'mouseOffset' in style_content or 'stats.' in style_content or 'waveHeights' in style_content:
                # Dynamic style
                out_content += content[start_idx:end_idx+1]
            else:
                class_name = f"{prefix}-style-{class_counter}"
                
                css_body = ""
                parts = re.split(r',\s*(?![^()]*\))', style_content)
                valid = True
                for part in parts:
                    if not part.strip(): continue
                    if ':' not in part:
                        valid = False
                        break
                    k, v = part.split(':', 1)
                    k = k.strip()
                    v = v.strip()
                    if v.startswith("'") and v.endswith("'"):
                        v = v[1:-1]
                    elif v.startswith('"') and v.endswith('"'):
                        v = v[1:-1]
                    # To kebab case
                    k = re.sub(r'([A-Z])', r'-\1', k).lower()
                    
                    # Convert JS properties to CSS values
                    # Handle WebkitBackgroundClip
                    if k.startswith('webkit-'):
                        k = '-' + k
                    
                    css_body += f"  {k}: {v};\n"
                
                if valid and css_body:
                    class_counter += 1
                    css_classes.append(f".{class_name} {{\n{css_body}}}")
                    
                    # Let's check if the element already has a className before this style
                    # We'll just replace style={{...}} with className={`... ${class_name}`}
                    # Actually, we can just look backwards in out_content to see if there's a className=
                    # A safer way is to just inject className
                    # But duplicate className is a React error.
                    # Let's use a special marker and fix it in a second pass.
                    out_content += f'__INJECT_CLASS__{class_name}__'
                else:
                    out_content += content[start_idx:end_idx+1]
            
            idx = end_idx + 1
        else:
            out_content += content[idx:start_idx+8]
            idx = start_idx + 8

    # Second pass: merge __INJECT_CLASS__ into existing classNames or create new ones
    def repl_tag(m):
        tag_content = m.group(0)
        # Find all injected classes
        injected = re.findall(r'__INJECT_CLASS__([a-zA-Z0-9_-]+)__', tag_content)
        if not injected:
            return tag_content
            
        tag_content = re.sub(r'__INJECT_CLASS__[a-zA-Z0-9_-]+__\s*', '', tag_content)
        
        classes_to_add = " ".join(injected)
        
        # Check if className exists
        if 'className="' in tag_content:
            tag_content = re.sub(r'className="([^"]+)"', rf'className="\1 {classes_to_add}"', tag_content)
        elif "className={" in tag_content:
            # Handle className={`some-class ${dynamic}`}
            # Find the starting brace
            # This is complex, just append it
            tag_content = re.sub(r'className=\{([^}]+)\}', rf'className={{`\1 {classes_to_add}`}}', tag_content)
            # fix double template literals if needed
            tag_content = tag_content.replace('}` ', '} ')
            tag_content = tag_content.replace('` `', ' ')
        else:
            # Add className before closing > or />
            if tag_content.endswith('/>'):
                tag_content = tag_content[:-2] + f' className="{classes_to_add}" />'
            else:
                tag_content = tag_content[:-1] + f' className="{classes_to_add}">'
        return tag_content

    # Match JSX opening tags
    out_content = re.sub(r'<[a-zA-Z0-9_.-]+[^>]*>', repl_tag, out_content)
    
    # Fix any className={`"xyz" hero-style-1`}
    out_content = out_content.replace('`"', '`').replace('"`', '`')
    out_content = out_content.replace("`'", "`").replace("'`", "`")

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(out_content)
        
    if css_classes:
        with open(css_filepath, 'a', encoding='utf-8') as f:
            f.write(f"\n/* Extracted from {prefix} */\n")
            f.write("\n".join(css_classes))
            f.write("\n")

if __name__ == "__main__":
    css_file = "client/src/styles/extracted-components.css"
    if os.path.exists(css_file):
        os.remove(css_file)
    process_file("client/src/components/Hero.jsx", css_file, "hero")
    process_file("client/src/components/Features.jsx", css_file, "features")
    
    # Also add import to neya-theme.css
    with open("client/src/styles/neya-theme.css", "r", encoding="utf-8") as f:
        theme = f.read()
    if "extracted-components.css" not in theme:
        with open("client/src/styles/neya-theme.css", "a", encoding="utf-8") as f:
            f.write("\n@import './extracted-components.css';\n")
    print("Done")
