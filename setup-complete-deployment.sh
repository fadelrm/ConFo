#!/bin/bash

# Complete OpenLiteSpeed Setup & Testing

SSH_HOST="96.9.212.72"
SSH_USER="jixGPXKTrdtOezX0"
SSH_PASS="gcsObp5HmFRJFzGJ"

echo "🚀 STEP 1: Starting OpenLiteSpeed Service..."
expect << 'EXPECT1'
set timeout 60
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "sudo -S systemctl start lsws"
expect {
    "password:" { send "gcsObp5HmFRJFzGJ\r"; exp_continue }
    eof
}
EXPECT1

sleep 2

echo "🌐 STEP 2: Configuring OpenLiteSpeed Virtual Host..."
expect << 'EXPECT2'
set timeout 120
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 bash << 'REMOTE'
# Create vhost config directory
sudo mkdir -p /usr/local/lsws/conf/vhosts/content-forge-ai

# Create virtual host config
cat << 'VHCONF' | sudo tee /usr/local/lsws/conf/vhosts/content-forge-ai/httpd_config.conf > /dev/null
docRoot                /var/www/content-forge-ai/frontend
enableExpires          1
expiresByType           text/html=A3600
expiresByType           text/css=A31536000
expiresByType           application/javascript=A31536000
expiresByType           image/*=A31536000

rewriteEnable           1
rewriteRule             ^index\.html$ - [L]
rewriteCond             %{REQUEST_FILENAME} !-f
rewriteCond             %{REQUEST_FILENAME} !-d
rewriteCond             %{REQUEST_FILENAME} !-l
rewriteRule             . /index.html [L]

extProcessor backend-api {
  type                  proxy
  address               127.0.0.1:5000
  maxConns              100
}

context /api {
  location              /api
  enableExpires         0
  handler               backend-api
}
VHCONF

echo "✅ Virtual host config created"
REMOTE
expect {
    "password:" { send "gcsObp5HmFRJFzGJ\r"; exp_continue }
    eof
}
EXPECT2

sleep 2

echo "🔧 STEP 3: Updating OpenLiteSpeed Main Config..."
expect << 'EXPECT3'
set timeout 120
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 bash << 'REMOTE'
# Backup original config
sudo cp /usr/local/lsws/conf/httpd_config.conf /usr/local/lsws/conf/httpd_config.conf.backup

# Add virtual host config (check if not already exists)
if ! sudo grep -q "virtualHost content-forge-ai" /usr/local/lsws/conf/httpd_config.conf; then
  cat << 'CONF' | sudo tee -a /usr/local/lsws/conf/httpd_config.conf > /dev/null

virtualHost content-forge-ai {
  vhRoot                /var/www/content-forge-ai/frontend
  configFile            /usr/local/lsws/conf/vhosts/content-forge-ai/httpd_config.conf
  allowSymbolLink       1
  enableScript          0
}

listener default {
  bindIP                0.0.0.0
  port                  80
  secure                0
  
  virtualHostConfig content-forge-ai {
    virtualHost       content-forge-ai
    domain            *
  }
}
CONF
fi

echo "✅ Main config updated"
REMOTE
expect {
    "password:" { send "gcsObp5HmFRJFzGJ\r"; exp_continue }
    eof
}
EXPECT3

sleep 2

echo "🔄 STEP 4: Restarting OpenLiteSpeed..."
expect << 'EXPECT4'
set timeout 60
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "sudo -S systemctl restart lsws"
expect {
    "password:" { send "gcsObp5HmFRJFzGJ\r"; exp_continue }
    eof
}
EXPECT4

sleep 3

echo "✅ STEP 5: Testing Frontend..."
expect << 'EXPECT5'
set timeout 30
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "curl -s http://localhost/ | head -30"
expect {
    "password:" { send "gcsObp5HmFRJFzGJ\r"; exp_continue }
    eof
}
EXPECT5

echo ""
echo "✅ STEP 6: Testing API Endpoints..."
expect << 'EXPECT6'
set timeout 30
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "curl -s http://localhost/api/health && echo '' && echo '---API Test Complete---'"
expect {
    "password:" { send "gcsObp5HmFRJFzGJ\r"; exp_continue }
    eof
}
EXPECT6

echo ""
echo "🎉 DEPLOYMENT COMPLETE!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Frontend: http://96.9.212.72"
echo "Backend: http://96.9.212.72/api/health"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

