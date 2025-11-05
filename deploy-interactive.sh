#!/bin/bash

# Content Forge AI - Interactive Deployment Script
# Handles password-based SSH with interactive prompts

set -e

SSH_HOST="96.9.212.72"
SSH_USER="jixGPXKTrdtOezX0"
DEPLOY_PATH="/var/www/content-forge-ai"
PROJECT_ROOT="/Users/fadel/Downloads/content-forge-ai-v2"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Content Forge AI - Auto Deployment${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e ""
echo -e "${YELLOW}⚠️  SSH password will be required${NC}"
echo -e "${YELLOW}   You'll be prompted for password during deployment${NC}"
echo -e ""
echo -e "${BLUE}Press Enter to continue...${NC}"
read

# Step 1: Verify build
echo -e "\n${YELLOW}[1/8] Verifying build...${NC}"
cd "$PROJECT_ROOT"
if [ ! -d "dist" ]; then
    echo "Building application..."
    npm run build
fi
echo -e "${GREEN}✅ Build ready${NC}"

# Step 2: Setup server directories (will prompt for password)
echo -e "\n${YELLOW}[2/8] Setting up server directories...${NC}"
echo -e "${YELLOW}Enter SSH password when prompted:${NC}"
ssh "$SSH_USER@$SSH_HOST" "sudo mkdir -p $DEPLOY_PATH/{frontend,backend,logs} && sudo chown -R \$USER:\$USER $DEPLOY_PATH && echo 'Directories created'"
echo -e "${GREEN}✅ Server directories ready${NC}"

# Step 3: Upload frontend (will prompt for password)
echo -e "\n${YELLOW}[3/8] Uploading frontend files...${NC}"
echo -e "${YELLOW}Enter SSH password when prompted:${NC}"
rsync -avz --progress dist/ "$SSH_USER@$SSH_HOST:$DEPLOY_PATH/frontend/"
echo -e "${GREEN}✅ Frontend uploaded${NC}"

# Step 4: Upload backend (will prompt for password)
echo -e "\n${YELLOW}[4/8] Uploading backend files...${NC}"
echo -e "${YELLOW}Enter SSH password when prompted:${NC}"
rsync -avz --progress backend/ "$SSH_USER@$SSH_HOST:$DEPLOY_PATH/backend/"
if [ -f ecosystem.config.js ]; then
    scp ecosystem.config.js "$SSH_USER@$SSH_HOST:$DEPLOY_PATH/"
fi
echo -e "${GREEN}✅ Backend uploaded${NC}"

# Step 5: Setup backend on server (will prompt for password)
echo -e "\n${YELLOW}[5/8] Setting up backend...${NC}"
echo -e "${YELLOW}Enter SSH password when prompted:${NC}"
ssh "$SSH_USER@$SSH_HOST" "bash -s" << 'REMOTE_SCRIPT'
    cd /var/www/content-forge-ai/backend
    
    # Install Node.js if needed
    if ! command -v node &> /dev/null; then
        echo "Installing Node.js..."
        curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
        sudo apt-get install -y nodejs
    fi
    
    # Install dependencies
    echo "Installing npm dependencies..."
    npm install --production || npm install
    
    # Set permissions
    chmod 600 .env 2>/dev/null || true
    chmod 644 *.js *.json 2>/dev/null || true
    
    echo "Backend setup complete"
REMOTE_SCRIPT
echo -e "${GREEN}✅ Backend configured${NC}"

# Step 6: Setup PM2 (will prompt for password)
echo -e "\n${YELLOW}[6/8] Setting up PM2...${NC}"
echo -e "${YELLOW}Enter SSH password when prompted:${NC}"
ssh "$SSH_USER@$SSH_HOST" "bash -s" << 'REMOTE_SCRIPT'
    cd /var/www/content-forge-ai
    
    # Install PM2 if needed
    if ! command -v pm2 &> /dev/null; then
        echo "Installing PM2..."
        sudo npm install -g pm2
    fi
    
    # Stop existing process
    pm2 stop content-forge-ai-api 2>/dev/null || true
    pm2 delete content-forge-ai-api 2>/dev/null || true
    
    # Start with PM2
    if [ -f ecosystem.config.js ]; then
        pm2 start ecosystem.config.js
    else
        pm2 start backend/server.js --name content-forge-ai-api
    fi
    
    # Setup auto-start (ignore errors if already configured)
    pm2 save || true
    
    echo ""
    echo "PM2 Status:"
    pm2 status
REMOTE_SCRIPT
echo -e "${GREEN}✅ PM2 configured${NC}"

# Step 7: Test backend
echo -e "\n${YELLOW}[7/8] Testing backend...${NC}"
sleep 3
BACKEND_TEST=$(ssh "$SSH_USER@$SSH_HOST" "curl -s http://localhost:5000/api/health" 2>/dev/null || echo "")
if echo "$BACKEND_TEST" | grep -q "ok"; then
    echo -e "${GREEN}✅ Backend API is running${NC}"
else
    echo -e "${YELLOW}⚠️  Checking PM2 logs...${NC}"
    ssh "$SSH_USER@$SSH_HOST" "pm2 logs content-forge-ai-api --lines 10 --nostream" 2>/dev/null || true
fi

# Step 8: Final summary
echo -e "\n${YELLOW}[8/8] Deployment complete!${NC}"

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}✅ Deployment Summary${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e ""
echo -e "${BLUE}Next Steps:${NC}"
echo -e ""
echo -e "${YELLOW}1. Configure OpenLiteSpeed:${NC}"
echo -e "   → Access: ${BLUE}https://${SSH_HOST}:7080${NC}"
echo -e "   → Follow Step 7 in DEPLOYMENT_STANDALONE.md"
echo -e ""
echo -e "${YELLOW}2. Verify backend:${NC}"
ssh "$SSH_USER@$SSH_HOST" "pm2 status && curl -s http://localhost:5000/api/health"
echo -e ""
echo -e "${YELLOW}3. Test frontend (after OpenLiteSpeed config):${NC}"
echo -e "   → ${BLUE}http://${SSH_HOST}${NC}"
echo -e ""
echo -e "${GREEN}========================================${NC}"

