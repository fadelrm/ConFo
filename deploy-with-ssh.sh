#!/bin/bash

# Content Forge AI - Deployment Script (Password-based SSH)
# For servers that require password authentication

set -e

# Configuration
SSH_HOST="96.9.212.72"
SSH_USER="jixGPXKTrdtOezX0"
SSH_KEY="$HOME/.ssh/content_forge_server"
DEPLOY_PATH="/var/www/content-forge-ai"
PROJECT_ROOT="/Users/fadel/Downloads/content-forge-ai-v2"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Content Forge AI - Auto Deployment${NC}"
echo -e "${GREEN}========================================${NC}"

# Function to execute remote command (with password if needed)
ssh_exec() {
    local cmd="$1"
    # Try with key first, fallback to password
    ssh -i "$SSH_KEY" -o ConnectTimeout=10 -o StrictHostKeyChecking=no "$SSH_USER@$SSH_HOST" "$cmd" 2>/dev/null || \
    ssh -o ConnectTimeout=10 -o StrictHostKeyChecking=no "$SSH_USER@$SSH_HOST" "$cmd"
}

# Function to upload files (with password if needed)
upload_files() {
    local source="$1"
    local dest="$2"
    rsync -avz --progress -e "ssh -i $SSH_KEY -o StrictHostKeyChecking=no" "$source" "$SSH_USER@$SSH_HOST:$dest" 2>/dev/null || \
    rsync -avz --progress -e "ssh -o StrictHostKeyChecking=no" "$source" "$SSH_USER@$SSH_HOST:$dest"
}

echo -e "\n${BLUE}📋 Deployment Steps:${NC}"
echo -e "   This script will deploy Content Forge AI to your server"
echo -e "   You may need to enter SSH password a few times"
echo -e ""

# Step 1: Verify build
echo -e "\n${YELLOW}[1/8] Verifying build...${NC}"
if [ ! -d "$PROJECT_ROOT/dist" ]; then
    echo -e "${YELLOW}Building application...${NC}"
    cd "$PROJECT_ROOT"
    npm run build
    echo -e "${GREEN}✅ Build complete${NC}"
else
    echo -e "${GREEN}✅ Build found${NC}"
fi

# Step 2: Test SSH connection
echo -e "\n${YELLOW}[2/8] Testing SSH connection...${NC}"
if ssh_exec "echo 'SSH OK'" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ SSH connection successful${NC}"
else
    echo -e "${RED}❌ SSH connection failed${NC}"
    echo -e "${YELLOW}Please check your SSH credentials and try again${NC}"
    exit 1
fi

# Step 3: Setup server directories
echo -e "\n${YELLOW}[3/8] Setting up server directories...${NC}"
ssh_exec "sudo mkdir -p $DEPLOY_PATH/{frontend,backend,logs} && sudo chown -R \$USER:\$USER $DEPLOY_PATH && echo 'Directories created'" || {
    echo -e "${RED}❌ Failed to create directories${NC}"
    exit 1
}
echo -e "${GREEN}✅ Server directories ready${NC}"

# Step 4: Upload frontend files
echo -e "\n${YELLOW}[4/8] Uploading frontend files...${NC}"
upload_files "$PROJECT_ROOT/dist/" "$DEPLOY_PATH/frontend/"
echo -e "${GREEN}✅ Frontend uploaded${NC}"

# Step 5: Upload backend files
echo -e "\n${YELLOW}[5/8] Uploading backend files...${NC}"
upload_files "$PROJECT_ROOT/backend/" "$DEPLOY_PATH/backend/"
if [ -f "$PROJECT_ROOT/ecosystem.config.js" ]; then
    upload_files "$PROJECT_ROOT/ecosystem.config.js" "$DEPLOY_PATH/"
fi
echo -e "${GREEN}✅ Backend uploaded${NC}"

# Step 6: Setup backend on server
echo -e "\n${YELLOW}[6/8] Setting up backend on server...${NC}"
ssh_exec "bash -s" << 'REMOTE_SCRIPT'
    cd /var/www/content-forge-ai/backend
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        echo "Installing Node.js..."
        curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
        sudo apt-get install -y nodejs
    fi
    
    # Install dependencies
    npm install --production 2>&1 | tail -20 || npm install 2>&1 | tail -20
    
    # Set permissions
    chmod 600 .env 2>/dev/null || true
    chmod 644 *.js *.json 2>/dev/null || true
    
    echo "Backend setup complete"
REMOTE_SCRIPT

echo -e "${GREEN}✅ Backend configured${NC}"

# Step 7: Setup PM2
echo -e "\n${YELLOW}[7/8] Setting up PM2...${NC}"
ssh_exec "bash -s" << 'REMOTE_SCRIPT'
    cd /var/www/content-forge-ai
    
    # Install PM2 if not exists
    if ! command -v pm2 &> /dev/null; then
        echo "Installing PM2..."
        sudo npm install -g pm2
    fi
    
    # Stop existing process if any
    pm2 stop content-forge-ai-api 2>/dev/null || true
    pm2 delete content-forge-ai-api 2>/dev/null || true
    
    # Start with PM2 (try ecosystem first, fallback to direct)
    if [ -f ecosystem.config.js ]; then
        pm2 start ecosystem.config.js
    else
        pm2 start backend/server.js --name content-forge-ai-api --cwd /var/www/content-forge-ai
    fi
    
    # Setup auto-start (may need manual sudo command)
    pm2 save || true
    
    echo "PM2 status:"
    pm2 status || true
REMOTE_SCRIPT

echo -e "${GREEN}✅ PM2 configured${NC}"

# Step 8: Test deployment
echo -e "\n${YELLOW}[8/8] Testing deployment...${NC}"
sleep 2  # Give backend time to start

BACKEND_TEST=$(ssh_exec "curl -s http://localhost:5000/api/health" 2>/dev/null || echo "")
if echo "$BACKEND_TEST" | grep -q "ok"; then
    echo -e "${GREEN}✅ Backend API is running${NC}"
else
    echo -e "${YELLOW}⚠️  Backend may still be starting. Checking logs...${NC}"
    ssh_exec "pm2 logs content-forge-ai-api --lines 10 --nostream" 2>/dev/null || true
fi

# Final summary
echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}✅ Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e ""
echo -e "${BLUE}Next Steps:${NC}"
echo -e ""
echo -e "${YELLOW}1. Configure OpenLiteSpeed Virtual Host:${NC}"
echo -e "   → Access: ${BLUE}https://${SSH_HOST}:7080${NC}"
echo -e "   → Follow Step 7 in DEPLOYMENT_STANDALONE.md"
echo -e ""
echo -e "${YELLOW}2. Verify Backend:${NC}"
echo -e "   → SSH: ${BLUE}ssh ${SSH_USER}@${SSH_HOST}${NC}"
echo -e "   → Check: ${BLUE}pm2 status${NC}"
echo -e "   → Test: ${BLUE}curl http://localhost:5000/api/health${NC}"
echo -e ""
echo -e "${YELLOW}3. After OpenLiteSpeed config, test frontend:${NC}"
echo -e "   → ${BLUE}http://${SSH_HOST}${NC}"
echo -e ""
echo -e "${GREEN}========================================${NC}"

