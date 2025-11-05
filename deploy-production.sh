#!/bin/bash

set -e

SSH_HOST="96.9.212.72"
SSH_USER="jixGPXKTrdtOezX0"
SSH_PASS="gcsObp5HmFRJFzGJ"
SSH_PORT="22"
FRONTEND_PATH="/home/jixGPXKTrdtOezX0/ContentForge/public_html"
BACKEND_PATH="/var/www/content-forge-ai/backend"
PROJECT_DIR="/Users/fadel/Downloads/content-forge-ai-v2"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Content Forge AI - Production Deployment${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "${BLUE}Server: ${SSH_USER}@${SSH_HOST}:${SSH_PORT}${NC}"
echo -e "${BLUE}Frontend: ${FRONTEND_PATH}${NC}"
echo -e "${BLUE}Backend: ${BACKEND_PATH}${NC}"
echo -e ""

# Step 1: Verify build
echo -e "${YELLOW}[1/7] Verifying build...${NC}"
cd "$PROJECT_DIR"
if [ ! -f "dist/index.html" ]; then
    echo -e "${YELLOW}Building application...${NC}"
    npm run build
fi
if [ ! -f "dist/index.html" ]; then
    echo -e "${RED}❌ Build failed - dist/index.html not found${NC}"
    exit 1
fi
if [ ! -f "server.js" ]; then
    echo -e "${RED}❌ server.js not found${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Build ready${NC}"

# Step 2: Test SSH connection
echo -e "\n${YELLOW}[2/7] Testing SSH connection...${NC}"
expect << 'EXPECT_EOF'
set timeout 15
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "echo 'SSH_TEST_SUCCESS' && pwd"
expect {
    "password:" {
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    "SSH_TEST_SUCCESS" {
        exit 0
    }
    timeout {
        exit 1
    }
    eof
}
EXPECT_EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ SSH connection successful${NC}"
else
    echo -e "${RED}❌ SSH connection failed${NC}"
    exit 1
fi

# Step 3: Create directories on server
echo -e "\n${YELLOW}[3/7] Creating directories and setting permissions...${NC}"
expect << 'EXPECT_EOF'
set timeout 15
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "echo 'gcsObp5HmFRJFzGJ' | sudo -S mkdir -p /var/www/content-forge-ai/backend /home/jixGPXKTrdtOezX0/ContentForge/public_html && echo 'gcsObp5HmFRJFzGJ' | sudo -S chown -R jixGPXKTrdtOezX0:jixGPXKTrdtOezX0 /var/www/content-forge-ai /home/jixGPXKTrdtOezX0/ContentForge && echo 'DIRECTORY_READY'"
expect {
    "password:" {
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    "DIRECTORY_READY" {
        exit 0
    }
    timeout {
        exit 1
    }
    eof
}
EXPECT_EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Directories ready${NC}"
else
    echo -e "${YELLOW}⚠️  Directory creation may have failed (continuing...)${NC}"
fi

# Step 4: Upload frontend files
echo -e "\n${YELLOW}[4/7] Uploading frontend files...${NC}"
expect << 'EXPECT_EOF'
set timeout 300
spawn scp -P 22 -o StrictHostKeyChecking=no -r /Users/fadel/Downloads/content-forge-ai-v2/dist/* jixGPXKTrdtOezX0@96.9.212.72:/home/jixGPXKTrdtOezX0/ContentForge/public_html/
expect {
    "password:" {
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    timeout {
        exit 1
    }
    eof
}
EXPECT_EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Frontend files uploaded${NC}"
else
    echo -e "${RED}❌ Frontend upload failed${NC}"
    exit 1
fi

# Step 5: Upload backend files
echo -e "\n${YELLOW}[5/7] Uploading backend files...${NC}"
expect << 'EXPECT_EOF'
set timeout 60
spawn scp -P 22 -o StrictHostKeyChecking=no /Users/fadel/Downloads/content-forge-ai-v2/server.js /Users/fadel/Downloads/content-forge-ai-v2/package.json jixGPXKTrdtOezX0@96.9.212.72:/var/www/content-forge-ai/backend/
expect {
    "password:" {
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    timeout {
        exit 1
    }
    eof
}
EXPECT_EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Backend files uploaded${NC}"
else
    echo -e "${RED}❌ Backend upload failed${NC}"
    exit 1
fi

# Step 6: Restart backend service (PM2)
echo -e "\n${YELLOW}[6/7] Restarting backend service (PM2)...${NC}"
expect << 'EXPECT_EOF'
set timeout 60
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "cd /var/www/content-forge-ai/backend && source ~/.nvm/nvm.sh && nvm use node && pm2 restart content-forge-ai-backend || pm2 start server.js --name content-forge-ai-backend && pm2 save && echo 'PM2_RESTARTED'"
expect {
    "password:" {
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    "PM2_RESTARTED" {
        exit 0
    }
    timeout {
        exit 1
    }
    eof
}
EXPECT_EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Backend service restarted${NC}"
else
    echo -e "${YELLOW}⚠️  PM2 restart may have failed (check manually)${NC}"
fi

# Step 7: Restart OpenLiteSpeed
echo -e "\n${YELLOW}[7/7] Restarting OpenLiteSpeed...${NC}"
expect << 'EXPECT_EOF'
set timeout 30
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "echo 'gcsObp5HmFRJFzGJ' | sudo -S /usr/local/lsws/bin/lswsctrl restart && echo 'LSWS_RESTARTED'"
expect {
    "password:" {
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    "LSWS_RESTARTED" {
        exit 0
    }
    timeout {
        exit 1
    }
    eof
}
EXPECT_EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ OpenLiteSpeed restarted${NC}"
else
    echo -e "${YELLOW}⚠️  OpenLiteSpeed restart may have failed${NC}"
fi

# Summary
echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}✅ Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "${BLUE}Deployed to:${NC}"
echo -e "  Server: ${SSH_USER}@${SSH_HOST}:${SSH_PORT}"
echo -e "  Frontend: ${FRONTEND_PATH}"
echo -e "  Backend: ${BACKEND_PATH}"
echo -e ""
echo -e "${YELLOW}Next Steps:${NC}"
echo -e "1. Test aplikasi: ${BLUE}https://ct.saavatar.click/${NC}"
echo -e "2. Hard refresh browser (Ctrl+Shift+R / Cmd+Shift+R)"
echo -e "3. Test image generation dengan OpenRouter API key"
echo -e "4. Check backend logs: ssh ${SSH_USER}@${SSH_HOST} 'pm2 logs content-forge-ai-backend'"
echo -e "${GREEN}========================================${NC}"
