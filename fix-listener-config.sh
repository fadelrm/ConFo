#!/bin/bash

# Fix OpenLiteSpeed Listener Configuration
# This script properly configures the listener to map domain to virtual host

SSH_HOST="96.9.212.72"
SSH_USER="jixGPXKTrdtOezX0"
SSH_PASS="gcsObp5HmFRJFzGJ"

echo "🔧 Fixing OpenLiteSpeed Listener Configuration..."

# Create Python script to fix listener config
cat > /tmp/fix_listener.py << 'PYSCRIPT'
import sys
import re

if len(sys.argv) < 2:
    print("Usage: python fix_listener.py <config_file>")
    sys.exit(1)

config_file = sys.argv[1]

try:
    with open(config_file, 'r') as f:
        content = f.read()
    
    # Check if listener Default exists
    if 'listener Default' not in content:
        print("ERROR: listener Default not found")
        sys.exit(1)
    
    # Check if mapping already exists
    if 'virtualHostConfig content-forge-ai' in content:
        print("INFO: Mapping already exists")
        sys.exit(0)
    
    # Find listener Default section and add mapping before closing brace
    pattern = r'(listener Default\s*\{[^}]*)(})'
    
    mapping = '''
    virtualHostConfig content-forge-ai {
      virtualHost              content-forge-ai
      domain                  ct.saavatar.click
    }
'''
    
    def replace_listener(match):
        listener_content = match.group(1)
        closing_brace = match.group(2)
        return listener_content + mapping + closing_brace
    
    new_content = re.sub(pattern, replace_listener, content, flags=re.DOTALL)
    
    if new_content != content:
        with open(config_file, 'w') as f:
            f.write(new_content)
        print("SUCCESS: Listener config updated")
    else:
        print("ERROR: Could not update config")
        sys.exit(1)
        
except Exception as e:
    print(f"ERROR: {e}")
    sys.exit(1)
PYSCRIPT

# Upload Python script
expect << 'EXPECT1'
set timeout 60
spawn scp -P 22 -o StrictHostKeyChecking=no /tmp/fix_listener.py jixGPXKTrdtOezX0@96.9.212.72:/tmp/fix_listener.py
expect {
    "password:" { 
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue 
    }
    eof
}
EXPECT1

# Run Python script on server
expect << 'EXPECT2'
set timeout 120
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "bash << 'REMOTE'
# Backup config
echo 'gcsObp5HmFRJFzGJ' | sudo -S cp /usr/local/lsws/conf/httpd_config.conf /usr/local/lsws/conf/httpd_config.conf.backup.$(date +%s)

# Check if Python 3 available
if command -v python3 &> /dev/null; then
    PYTHON=python3
elif command -v python &> /dev/null; then
    PYTHON=python
else
    echo 'ERROR: Python not found'
    exit 1
fi

# Run fix script
echo 'gcsObp5HmFRJFzGJ' | sudo -S $PYTHON /tmp/fix_listener.py /usr/local/lsws/conf/httpd_config.conf
REMOTE
"
expect {
    "password:" { 
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue 
    }
    eof
}
EXPECT2

echo "✅ Listener configuration updated"
echo "🔄 Restarting OpenLiteSpeed..."

expect << 'EXPECT3'
set timeout 60
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "echo 'gcsObp5HmFRJFzGJ' | sudo -S systemctl restart lsws && sleep 5 && echo '✅ OpenLiteSpeed restarted'"
expect {
    "password:" { 
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue 
    }
    eof
}
EXPECT3

echo ""
echo "🧪 Testing configuration..."
sleep 5

echo ""
echo "Test 1: Frontend"
curl -s -I https://ct.saavatar.click/ 2>&1 | head -10

echo ""
echo "Test 2: API"
curl -s https://ct.saavatar.click/api/health 2>&1 | head -5

echo ""
echo "✅ Done!"

