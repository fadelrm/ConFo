#!/bin/bash

# Content Forge AI - Quick Deployment Script
# Uses expect for password-based SSH authentication

set -e

SSH_HOST="96.9.212.72"
SSH_USER="jixGPXKTrdtOezX0"
SSH_PASS="gcsObp5HmFRJFzGJ"
SSH_PORT="22"
DEPLOY_PATH="/var/www/content-forge-ai/frontend"
PROJECT_ROOT="/Users/fadel/Downloads/content-forge-ai-v2"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Content Forge AI - Deployment${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "${BLUE}Server: ${SSH_USER}@${SSH_HOST}:${SSH_PORT}${NC}"
echo -e "${BLUE}Target: ${DEPLOY_PATH}${NC}"
echo -e ""

# Step 1: Verify build
echo -e "${YELLOW}[1/5] Verifying build...${NC}"
cd "$PROJECT_ROOT"
if [ ! -d "dist" ]; then
    echo "Building application..."
    npm run build
fi
if [ ! -f "dist/index.html" ]; then
    echo -e "${RED}❌ Build failed - dist/index.html not found${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Build ready${NC}"

# Step 2: Test SSH connection
echo -e "\n${YELLOW}[2/5] Testing SSH connection...${NC}"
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

# Step 3: Create directory on server
echo -e "\n${YELLOW}[3/5] Creating deployment directory...${NC}"
expect << 'EXPECT_EOF'
set timeout 15
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "sudo mkdir -p /var/www/content-forge-ai/frontend && sudo chown -R jixGPXKTrdtOezX0:jixGPXKTrdtOezX0 /var/www/content-forge-ai && echo 'DIRECTORY_READY'"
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
    echo -e "${GREEN}✅ Directory ready${NC}"
else
    echo -e "${YELLOW}⚠️  Directory may already exist (continuing...)${NC}"
fi

# Step 4: Upload files
echo -e "\n${YELLOW}[4/5] Uploading files...${NC}"
expect << EXPECT_EOF
set timeout 300
spawn scp -P 22 -o StrictHostKeyChecking=no -r /Users/fadel/Downloads/content-forge-ai-v2/dist/* jixGPXKTrdtOezX0@96.9.212.72:/var/www/content-forge-ai/frontend/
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
    echo -e "${GREEN}✅ Files uploaded successfully${NC}"
else
    echo -e "${RED}❌ Upload failed${NC}"
    exit 1
fi

# Step 5: Set permissions
echo -e "\n${YELLOW}[5/5] Setting permissions...${NC}"
expect << 'EXPECT_EOF'
set timeout 15
spawn ssh -p 22 -o StrictHostKeyChecking=no jixGPXKTrdtOezX0@96.9.212.72 "chmod 644 /var/www/content-forge-ai/frontend/*.html 2>/dev/null; chmod 644 /var/www/content-forge-ai/frontend/js/*.js 2>/dev/null; echo 'PERMISSIONS_SET'"
expect {
    "password:" {
        send "gcsObp5HmFRJFzGJ\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    "PERMISSIONS_SET" {
        exit 0
    }
    timeout {
        exit 0
    }
    eof
}
EXPECT_EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Permissions set${NC}"
else
    echo -e "${YELLOW}⚠️  Permissions check skipped (may be OK)${NC}"
fi

# Summary
echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}✅ Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e ""
echo -e "${BLUE}Deployed to:${NC}"
echo -e "  Server: ${SSH_USER}@${SSH_HOST}:${SSH_PORT}"
echo -e "  Path: ${DEPLOY_PATH}"
echo -e ""
echo -e "${YELLOW}Next Steps:${NC}"
echo -e "1. Test aplikasi: ${BLUE}https://ct.saavatar.click/${NC}"
echo -e "2. Hard refresh browser (Ctrl+Shift+R / Cmd+Shift+R)"
echo -e "3. Test fitur 3 variasi untuk X & Threads (Short/quote Post)"
echo -e "4. Verify output tidak mengandung metadata"
echo -e ""
echo -e "${GREEN}========================================${NC}"

