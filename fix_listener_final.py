#!/usr/bin/env python3
"""
Fix OpenLiteSpeed Listener Configuration
Adds domain mapping for ct.saavatar.click to content-forge-ai virtual host
"""

import sys
import re

def fix_listener_config(config_file):
    """Fix listener configuration to map domain to virtual host"""
    
    try:
        # Read config file
        with open(config_file, 'r') as f:
            content = f.read()
        
        original_content = content
        
        # First, ensure virtual host definition exists
        if 'virtualHost content-forge-ai {' not in content:
            # Find a good place to insert (before listeners)
            match = re.search(r'(^virtualHost Example)', content, re.MULTILINE)
            if match:
                vhost_def = '''virtualHost content-forge-ai {
    docRoot                    /var/www/content-forge-ai/frontend
    configFile                 $SERVER_ROOT/conf/vhosts/content-forge-ai/httpd_config.conf
}
'''
                content = content[:match.start()] + vhost_def + '\n' + content[match.start():]
            else:
                # Insert before first listener
                match = re.search(r'(^listener)', content, re.MULTILINE)
                if match:
                    vhost_def = '''virtualHost content-forge-ai {
    docRoot                    /var/www/content-forge-ai/frontend
    configFile                 $SERVER_ROOT/conf/vhosts/content-forge-ai/httpd_config.conf
}

'''
                    content = content[:match.start()] + vhost_def + content[match.start():]
        
        # Fix listener Default mapping
        # Pattern: find "map Example *" in listener Default block and add our mapping after it
        listener_default_pattern = r'(listener Default\{[^}]*map\s+Example\s+\*)'
        
        def add_mapping(match):
            return match.group(1) + '\n    map                     content-forge-ai ct.saavatar.click'
        
        content = re.sub(listener_default_pattern, add_mapping, content, flags=re.DOTALL)
        
        # Fix listener DefaultHttps mapping
        listener_https_pattern = r'(listener DefaultHttps \{[^}]*map\s+Example\s+\*)'
        content = re.sub(listener_https_pattern, add_mapping, content, flags=re.DOTALL)
        
        # Write back if changed
        if content != original_content:
            with open(config_file, 'w') as f:
                f.write(content)
            print("SUCCESS: Config file updated")
            return 0
        else:
            print("INFO: No changes needed")
            return 0
            
    except Exception as e:
        print(f"ERROR: {e}")
        return 1

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python3 fix_listener_final.py <config_file>")
        sys.exit(1)
    
    config_file = sys.argv[1]
    sys.exit(fix_listener_config(config_file))

