#!/bin/bash

# Configure OpenLiteSpeed for Content Forge AI
# This script creates/modifies httpd_config.conf via SSH

SSH_HOST="96.9.212.72"
SSH_USER="jixGPXKTrdtOezX0"
SSH_PASS="gcsObp5HmFRJFzGJ"
SSH_PORT="22"

echo "Configuring OpenLiteSpeed Virtual Host..."

# Create OpenLiteSpeed configuration
expect << 'EXPECT_EOF'
set timeout 120
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "sudo tee /usr/local/lsws/conf/vhosts/content-forge-ai/httpd_config.conf > /dev/null << 'CONFIG'
docRoot                /var/www/content-forge-ai/frontend
enableExpires          1
expiresByType           text/html=A3600
expiresByType           text/css=A31536000
expiresByType           application/javascript=A31536000
expiresByType           image/*=A31536000

# Rewrite rules
rewriteEnable           1
rewriteRule             ^/index\.html$ - [L]
rewriteCond             %{REQUEST_FILENAME} !-f
rewriteCond             %{REQUEST_FILENAME} !-d
rewriteCond             %{REQUEST_FILENAME} !-l
rewriteRule             . /index.html [L]

# Proxy configuration
extProcessor            backend-api {
  type                  proxy
  address               127.0.0.1:5000
  maxConns              100
}

context /api {
  location              /api
  enableExpires         0
  handler               backend-api
}
CONFIG
"
expect {
    "password:" { 
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue 
    }
    eof
}
EXPECT_EOF

echo "Creating virtual host..."

expect << 'EXPECT_EOF'
set timeout 60
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "sudo mkdir -p /usr/local/lsws/conf/vhosts/content-forge-ai && sudo chown -R nobody:nogroup /usr/local/lsws/conf/vhosts/content-forge-ai"
expect {
    "password:" { 
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue 
    }
    eof
}
EXPECT_EOF

echo "Updating OpenLiteSpeed main configuration..."

expect << 'EXPECT_EOF'
set timeout 60
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "sudo bash -c 'cat >> /usr/local/lsws/conf/httpd_config.conf << \"EOF\"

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
}

virtualHostConfig content-forge-ai {
  virtualHost           content-forge-ai
  scriptHandlerURI      .php
}
EOF
'"
expect {
    "password:" { 
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue 
    }
    eof
}
EXPECT_EOF

echo "Restarting OpenLiteSpeed..."

expect << 'EXPECT_EOF'
set timeout 60
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "sudo systemctl restart lsws || sudo /usr/local/lsws/bin/lswsctrl restart"
expect {
    "password:" { 
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue 
    }
    eof
}
EXPECT_EOF

echo "✅ OpenLiteSpeed configuration complete!"
echo "Testing application..."

sleep 3

expect << 'EXPECT_EOF'
set timeout 30
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "curl -s http://localhost/ | head -20 && echo '---' && curl -s http://localhost/api/health"
expect {
    "password:" { 
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue 
    }
    eof
}
EXPECT_EOF

echo "✅ Deployment complete!"
echo "Frontend: http://96.9.212.72"
echo "Backend API: http://96.9.212.72/api/health"
