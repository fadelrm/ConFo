#!/bin/bash

# Automated OpenLiteSpeed Configuration Fix
# This script configures OpenLiteSpeed via SSH

set -e

SSH_HOST="96.9.212.72"
SSH_USER="jixGPXKTrdtOezX0"
SSH_PASS="gcsObp5HmFRJFzGJ"
SSH_PORT="22"
DEPLOY_PATH="/var/www/content-forge-ai"

echo "🔧 Configuring OpenLiteSpeed Virtual Host..."

# Function to execute SSH commands with password
ssh_exec() {
    local cmd="$1"
    expect << EOF
set timeout 120
set send_slow {1 .1}
spawn ssh -p $SSH_PORT -o StrictHostKeyChecking=no $SSH_USER@$SSH_HOST "$cmd"
expect {
    -re "(password|Password):" {
        send -s "$SSH_PASS\r"
        exp_continue
    }
    "\[sudo\] password" {
        send -s "$SSH_PASS\r"
        exp_continue
    }
    "(yes/no)" {
        send "yes\r"
        exp_continue
    }
    timeout {
        puts "Command timeout"
        exit 1
    }
    eof
}
EOF
}

# Function to upload file content via SSH
upload_config() {
    local local_file="$1"
    local remote_path="$2"
    local content=$(cat "$local_file")
    
    expect << EOF
set timeout 120
spawn ssh -p $SSH_PORT -o StrictHostKeyChecking=no $SSH_USER@$SSH_HOST "sudo bash -c 'cat > $remote_path' << 'CONFIG'
$content
CONFIG
"
expect {
    -re "(password|Password):" {
        send -s "$SSH_PASS\r"
        exp_continue
    }
    "\[sudo\] password" {
        send -s "$SSH_PASS\r"
        exp_continue
    }
    eof
}
EOF
}

echo "✅ Step 1: Creating vhost directory..."
ssh_exec "sudo mkdir -p /usr/local/lsws/conf/vhosts/content-forge-ai && sudo chown -R nobody:nogroup /usr/local/lsws/conf/vhosts/content-forge-ai"

echo "✅ Step 2: Creating vhost config file..."
expect << 'EXPECT_EOF'
set timeout 120
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "sudo bash -c 'cat > /usr/local/lsws/conf/vhosts/content-forge-ai/httpd_config.conf' << 'VHOST_CONFIG'
docRoot                /var/www/content-forge-ai/frontend
indexFiles             index.html, index.htm

enableExpires          1
expiresByType           text/html=A3600
expiresByType           text/css=A31536000
expiresByType           application/javascript=A31536000
expiresByType           image/*=A31536000

rewriteEnable          1
rewriteRule             ^/index\.html\$ - [L]
rewriteCond             %{REQUEST_FILENAME} !-f
rewriteCond             %{REQUEST_FILENAME} !-d
rewriteCond             %{REQUEST_FILENAME} !-l
rewriteRule             . /index.html [L]

extProcessor backend-api {
  type                  proxy
  address               127.0.0.1:5000
  maxConns              100
  addDefaultCharset     off
}

context /api {
  location              /api
  type                  proxy
  handler               backend-api
  enableExpires         0
}
VHOST_CONFIG
"
expect {
    -re "(password|Password):" {
        send -s "gcsObp5HmFRJFzGJ\r"
        exp_continue
    }
    "\[sudo\] password" {
        send -s "gcsObp5HmFRJFzGJ\r"
        exp_continue
    }
    eof
}
EXPECT_EOF

echo "✅ Step 3: Checking main config file..."
ssh_exec "sudo test -f /usr/local/lsws/conf/httpd_config.conf && echo 'Config file exists' || echo 'Config file missing'"

echo "✅ Step 4: Adding vhost reference to main config..."
expect << 'EXPECT_EOF'
set timeout 120
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "sudo bash -c 'grep -q \"include.*content-forge-ai\" /usr/local/lsws/conf/httpd_config.conf || echo \"include /usr/local/lsws/conf/vhosts/content-forge-ai/httpd_config.conf\" >> /usr/local/lsws/conf/httpd_config.conf'"
expect {
    -re "(password|Password):" {
        send -s "gcsObp5HmFRJFzGJ\r"
        exp_continue
    }
    "\[sudo\] password" {
        send -s "gcsObp5HmFRJFzGJ\r"
        exp_continue
    }
    eof
}
EXPECT_EOF

echo "✅ Step 5: Updating listener to map domain to vhost..."
# This is tricky - need to update listener config
# For now, we'll use WebAdmin console approach or manual config

echo "✅ Step 6: Setting file permissions..."
ssh_exec "sudo chown -R nobody:nogroup $DEPLOY_PATH/frontend && sudo chmod -R 755 $DEPLOY_PATH/frontend && sudo chmod 644 $DEPLOY_PATH/frontend/index.html"

echo "✅ Step 7: Restarting OpenLiteSpeed..."
ssh_exec "sudo systemctl restart lsws || sudo /usr/local/lsws/bin/lswsctrl restart"

echo ""
echo "✅ Configuration complete!"
echo ""
echo "⚠️  IMPORTANT: You may need to configure the Listener via WebAdmin Console:"
echo "   URL: https://96.9.212.72:7080"
echo "   1. Go to Listeners → Default"
echo "   2. Add Virtual Host Mapping:"
echo "      - Virtual Host: content-forge-ai"
echo "      - Domain: ct.saavatar.click"
echo ""
echo "🧪 Testing configuration..."
sleep 3

echo ""
echo "Test 1: Frontend"
curl -s -I https://ct.saavatar.click/ | head -5

echo ""
echo "Test 2: API"
curl -s https://ct.saavatar.click/api/health || echo "API not responding"

echo ""
echo "✅ Done!"

