#!/bin/bash

# Content Forge AI - Final Automated Deployment
# Handles SSH password and deployment steps with retry logic

set -e

SSH_HOST="96.9.212.72"
SSH_USER="jixGPXKTrdtOezX0"
SSH_PASS="gcsObp5HmFRJFzGJ"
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

# Function to execute remote command with retry
ssh_exec_with_retry() {
    local cmd="$1"
    local max_retries=3
    local retry=0
    
    while [ $retry -lt $max_retries ]; do
        expect << EOF 2>/dev/null
set timeout 60
spawn ssh -o StrictHostKeyChecking=no -o ConnectTimeout=10 $SSH_USER@$SSH_HOST "$cmd"
expect {
    "password:" {
        send "$SSH_PASS\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    eof
}
EOF
        if [ $? -eq 0 ]; then
            return 0
        fi
        retry=$((retry + 1))
        echo -e "${YELLOW}Retry $retry/$max_retries...${NC}"
        sleep 2
    done
    return 1
}

# Function to upload with retry
upload_with_retry() {
    local source="$1"
    local dest="$2"
    local max_retries=3
    local retry=0
    
    while [ $retry -lt $max_retries ]; do
        expect << EOF 2>/dev/null
set timeout 300
spawn rsync -avz --progress -e "ssh -o StrictHostKeyChecking=no -o ConnectTimeout=10" "$source" "$SSH_USER@$SSH_HOST:$dest"
expect {
    "password:" {
        send "$SSH_PASS\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    eof
}
EOF
        if [ $? -eq 0 ]; then
            return 0
        fi
        retry=$((retry + 1))
        echo -e "${YELLOW}Upload retry $retry/$max_retries...${NC}"
        sleep 2
    done
    return 1
}

# Step 1: Verify build
echo -e "\n${YELLOW}[1/8] Verifying build...${NC}"
cd "$PROJECT_ROOT"
if [ ! -d "dist" ]; then
    echo "Building application..."
    npm run build
fi
echo -e "${GREEN}✅ Build ready${NC}"

# Step 2: Test SSH
echo -e "\n${YELLOW}[2/8] Testing SSH connection...${NC}"
if ssh_exec_with_retry "echo 'SSH OK'" | grep -q "SSH OK"; then
    echo -e "${GREEN}✅ SSH connection successful${NC}"
else
    echo -e "${RED}❌ SSH connection failed after retries${NC}"
    exit 1
fi

# Step 3: Setup directories
echo -e "\n${YELLOW}[3/8] Setting up server directories...${NC}"
if ssh_exec_with_retry "sudo mkdir -p $DEPLOY_PATH/{frontend,backend,logs} && sudo chown -R \$USER:\$USER $DEPLOY_PATH && echo 'Done'"; then
    echo -e "${GREEN}✅ Server directories ready${NC}"
else
    echo -e "${RED}❌ Failed to create directories${NC}"
    exit 1
fi

# Step 4: Upload frontend
echo -e "\n${YELLOW}[4/8] Uploading frontend files...${NC}"
if upload_with_retry "$PROJECT_ROOT/dist/" "$DEPLOY_PATH/frontend/"; then
    echo -e "${GREEN}✅ Frontend uploaded${NC}"
else
    echo -e "${RED}❌ Frontend upload failed${NC}"
    exit 1
fi

# Step 5: Upload backend
echo -e "\n${YELLOW}[5/8] Uploading backend files...${NC}"
if upload_with_retry "$PROJECT_ROOT/backend/" "$DEPLOY_PATH/backend/"; then
    echo -e "${GREEN}✅ Backend uploaded${NC}"
else
    echo -e "${RED}❌ Backend upload failed${NC}"
    exit 1
fi

# Upload ecosystem.config.js if exists
if [ -f "$PROJECT_ROOT/ecosystem.config.js" ]; then
    expect << EOF > /dev/null 2>&1
set timeout 60
spawn scp -o StrictHostKeyChecking=no -o ConnectTimeout=10 "$PROJECT_ROOT/ecosystem.config.js" "$SSH_USER@$SSH_HOST:$DEPLOY_PATH/"
expect {
    "password:" { send "$SSH_PASS\r"; exp_continue }
    "yes/no" { send "yes\r"; exp_continue }
    eof
}
EOF
fi

# Step 6: Setup backend
echo -e "\n${YELLOW}[6/8] Setting up backend...${NC}"
ssh_exec_with_retry "bash -s" << 'REMOTE_SCRIPT'
    cd /var/www/content-forge-ai/backend
    
    if ! command -v node &> /dev/null; then
        echo "Installing Node.js..."
        curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
        sudo apt-get install -y nodejs
    fi
    
    echo "Installing npm dependencies..."
    npm install --production 2>&1 | tail -20 || npm install 2>&1 | tail -20
    
    chmod 600 .env 2>/dev/null || true
    chmod 644 *.js *.json 2>/dev/null || true
    
    echo "Backend setup complete"
REMOTE_SCRIPT
echo -e "${GREEN}✅ Backend configured${NC}"

# Step 7: Setup PM2
echo -e "\n${YELLOW}[7/8] Setting up PM2...${NC}"
ssh_exec_with_retry "bash -s" << 'REMOTE_SCRIPT'
    cd /var/www/content-forge-ai
    
    if ! command -v pm2 &> /dev/null; then
        echo "Installing PM2..."
        sudo npm install -g pm2
    fi
    
    pm2 stop content-forge-ai-api 2>/dev/null || true
    pm2 delete content-forge-ai-api 2>/dev/null || true
    
    if [ -f ecosystem.config.js ]; then
        pm2 start ecosystem.config.js
    else
        pm2 start backend/server.js --name content-forge-ai-api --cwd /var/www/content-forge-ai
    fi
    
    pm2 save || true
    echo ""
    pm2 status
REMOTE_SCRIPT
echo -e "${GREEN}✅ PM2 configured${NC}"

# Step 8: Test
echo -e "\n${YELLOW}[8/8] Testing deployment...${NC}"
sleep 3

BACKEND_RESPONSE=$(ssh_exec_with_retry "curl -s http://localhost:5000/api/health" 2>/dev/null | grep -o "ok" || echo "")
if [ -n "$BACKEND_RESPONSE" ]; then
    echo -e "${GREEN}✅ Backend API is running${NC}"
else
    echo -e "${YELLOW}⚠️  Checking PM2 status...${NC}"
    ssh_exec_with_retry "pm2 status && pm2 logs content-forge-ai-api --lines 10 --nostream" 2>/dev/null || true
fi

# Summary
echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}✅ Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "${BLUE}Server: ${SSH_USER}@${SSH_HOST}${NC}"
echo -e "${BLUE}Path: ${DEPLOY_PATH}${NC}"
echo -e ""
echo -e "${YELLOW}Next Steps:${NC}"
echo -e "1. Configure OpenLiteSpeed: ${BLUE}https://${SSH_HOST}:7080${NC}"
echo -e "2. Follow Step 7 in DEPLOYMENT_STANDALONE.md"
echo -e "3. Test frontend: ${BLUE}http://${SSH_HOST}${NC}"
echo -e "${GREEN}========================================${NC}"

