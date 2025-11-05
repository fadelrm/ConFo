#!/bin/bash

# Content Forge AI - Auto Deployment Script
# Handles SSH authentication and automated deployment

set -e

# Configuration
SSH_HOST="96.9.212.72"
SSH_USER="jixGPXKTrdtOezX0"
SSH_KEY="$HOME/.ssh/content_forge_server"
DEPLOY_PATH="/var/www/content-forge-ai"
PROJECT_ROOT="/Users/fadel/Downloads/content-forge-ai-v2"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Content Forge AI - Auto Deployment${NC}"
echo -e "${GREEN}========================================${NC}"

# Function to test SSH connection
test_ssh() {
    echo -e "\n${YELLOW}[1/10] Testing SSH connection...${NC}"
    if ssh -i "$SSH_KEY" -o ConnectTimeout=10 -o StrictHostKeyChecking=no "$SSH_USER@$SSH_HOST" "echo 'Connection OK'" 2>/dev/null; then
        echo -e "${GREEN}✅ SSH connection successful${NC}"
        return 0
    else
        echo -e "${RED}❌ SSH connection failed${NC}"
        return 1
    fi
}

# Function to setup SSH key on server
setup_ssh_key() {
    echo -e "\n${YELLOW}Setting up SSH key on server...${NC}"
    echo -e "${YELLOW}You may need to enter password once...${NC}"
    
    # Try to copy key
    if ssh-copy-id -i "$SSH_KEY.pub" -o StrictHostKeyChecking=no "$SSH_USER@$SSH_HOST" 2>/dev/null; then
        echo -e "${GREEN}✅ SSH key installed on server${NC}"
        return 0
    else
        echo -e "${YELLOW}⚠️  SSH key copy failed. Trying manual setup...${NC}"
        echo -e "${YELLOW}Please run this manually or enter password when prompted${NC}"
        return 1
    fi
}

# Function to verify build exists
verify_build() {
    echo -e "\n${YELLOW}[2/10] Verifying build...${NC}"
    if [ ! -d "$PROJECT_ROOT/dist" ]; then
        echo -e "${RED}❌ dist/ folder not found. Building...${NC}"
        cd "$PROJECT_ROOT"
        npm run build
    else
        echo -e "${GREEN}✅ Build found${NC}"
    fi
}

# Function to create directory structure on server
setup_server_dirs() {
    echo -e "\n${YELLOW}[3/10] Setting up server directories...${NC}"
    ssh -i "$SSH_KEY" "$SSH_USER@$SSH_HOST" "bash -s" << 'EOF'
        DEPLOY_PATH="/var/www/content-forge-ai"
        sudo mkdir -p "$DEPLOY_PATH"/{frontend,backend,logs}
        sudo chown -R "$USER:$USER" "$DEPLOY_PATH"
        echo "✅ Directories created"
EOF
    echo -e "${GREEN}✅ Server directories ready${NC}"
}

# Function to upload files
upload_files() {
    echo -e "\n${YELLOW}[4/10] Uploading files...${NC}"
    
    # Upload frontend
    echo "Uploading frontend files..."
    rsync -avz --progress -e "ssh -i $SSH_KEY" \
        "$PROJECT_ROOT/dist/" "$SSH_USER@$SSH_HOST:$DEPLOY_PATH/frontend/" || {
        echo -e "${RED}❌ Frontend upload failed${NC}"
        return 1
    }
    
    # Upload backend
    echo "Uploading backend files..."
    rsync -avz --progress -e "ssh -i $SSH_KEY" \
        "$PROJECT_ROOT/backend/" "$SSH_USER@$SSH_HOST:$DEPLOY_PATH/backend/" || {
        echo -e "${RED}❌ Backend upload failed${NC}"
        return 1
    }
    
    # Upload config files
    echo "Uploading config files..."
    scp -i "$SSH_KEY" "$PROJECT_ROOT/ecosystem.config.js" "$SSH_USER@$SSH_HOST:$DEPLOY_PATH/" 2>/dev/null || true
    
    echo -e "${GREEN}✅ Files uploaded${NC}"
}

# Function to setup backend on server
setup_backend() {
    echo -e "\n${YELLOW}[5/10] Setting up backend...${NC}"
    ssh -i "$SSH_KEY" "$SSH_USER@$SSH_HOST" "bash -s" << EOF
        cd $DEPLOY_PATH/backend
        
        # Install dependencies
        if ! command -v npm &> /dev/null; then
            echo "❌ npm not found. Installing Node.js..."
            curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
            sudo apt-get install -y nodejs
        fi
        
        npm install --production || npm install
        
        # Set permissions
        chmod 600 .env 2>/dev/null || true
        chmod 644 *.js *.json 2>/dev/null || true
        
        echo "✅ Backend setup complete"
EOF
    echo -e "${GREEN}✅ Backend configured${NC}"
}

# Function to setup PM2
setup_pm2() {
    echo -e "\n${YELLOW}[6/10] Setting up PM2...${NC}"
    ssh -i "$SSH_KEY" "$SSH_USER@$SSH_HOST" "bash -s" << EOF
        cd $DEPLOY_PATH
        
        # Install PM2 if not exists
        if ! command -v pm2 &> /dev/null; then
            echo "Installing PM2..."
            sudo npm install -g pm2
        fi
        
        # Stop existing process if any
        pm2 stop content-forge-ai-api 2>/dev/null || true
        pm2 delete content-forge-ai-api 2>/dev/null || true
        
        # Start with PM2
        pm2 start ecosystem.config.js || pm2 start backend/server.js --name content-forge-ai-api
        
        # Setup startup
        pm2 startup 2>/dev/null | grep -v "PM2" | bash || true
        pm2 save
        
        echo "✅ PM2 configured"
EOF
    echo -e "${GREEN}✅ PM2 running${NC}"
}

# Function to configure OpenLiteSpeed
configure_openlitespeed() {
    echo -e "\n${YELLOW}[7/10] Configuring OpenLiteSpeed...${NC}"
    
    # Check if OpenLiteSpeed is installed
    if ssh -i "$SSH_KEY" "$SSH_USER@$SSH_HOST" "test -d /usr/local/lsws" 2>/dev/null; then
        echo -e "${GREEN}✅ OpenLiteSpeed detected${NC}"
        echo -e "${YELLOW}⚠️  OpenLiteSpeed config needs to be done via web UI${NC}"
        echo -e "${YELLOW}   Access: https://$SSH_HOST:7080${NC}"
        echo -e "${YELLOW}   Follow steps 7.2-7.6 in DEPLOYMENT_STANDALONE.md${NC}"
    else
        echo -e "${YELLOW}⚠️  OpenLiteSpeed not found. Skipping...${NC}"
    fi
}

# Function to test deployment
test_deployment() {
    echo -e "\n${YELLOW}[8/10] Testing deployment...${NC}"
    
    # Test backend
    echo "Testing backend API..."
    BACKEND_RESPONSE=$(ssh -i "$SSH_KEY" "$SSH_USER@$SSH_HOST" "curl -s http://localhost:5000/api/health" 2>/dev/null || echo "")
    
    if echo "$BACKEND_RESPONSE" | grep -q "ok"; then
        echo -e "${GREEN}✅ Backend API working${NC}"
    else
        echo -e "${RED}❌ Backend API not responding${NC}"
        ssh -i "$SSH_KEY" "$SSH_USER@$SSH_HOST" "pm2 logs content-forge-ai-api --lines 20"
    fi
    
    # Test PM2 status
    echo "Checking PM2 status..."
    ssh -i "$SSH_KEY" "$SSH_USER@$SSH_HOST" "pm2 status" || true
    
    echo -e "${GREEN}✅ Deployment test complete${NC}"
}

# Function to show summary
show_summary() {
    echo -e "\n${GREEN}========================================${NC}"
    echo -e "${GREEN}Deployment Summary${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo -e "Server: ${SSH_USER}@${SSH_HOST}"
    echo -e "Path: ${DEPLOY_PATH}"
    echo -e "\n${YELLOW}Next Steps:${NC}"
    echo -e "1. Configure OpenLiteSpeed Virtual Host:"
    echo -e "   → Access: https://${SSH_HOST}:7080"
    echo -e "   → Follow Step 7 in DEPLOYMENT_STANDALONE.md"
    echo -e "\n2. Test frontend:"
    echo -e "   → http://${SSH_HOST} (after OpenLiteSpeed config)"
    echo -e "\n3. Check logs:"
    echo -e "   → ssh ${SSH_USER}@${SSH_HOST}"
    echo -e "   → pm2 logs content-forge-ai-api"
    echo -e "${GREEN}========================================${NC}"
}

# Main execution
main() {
    # Test SSH connection
    if ! test_ssh; then
        echo -e "\n${YELLOW}SSH connection failed. Attempting to setup SSH key...${NC}"
        if ! setup_ssh_key; then
            echo -e "${RED}❌ Cannot establish SSH connection${NC}"
            echo -e "${YELLOW}Please setup SSH key manually or check credentials${NC}"
            exit 1
        fi
        
        # Test again after key setup
        if ! test_ssh; then
            echo -e "${RED}❌ SSH connection still failing${NC}"
            exit 1
        fi
    fi
    
    # Continue with deployment
    verify_build
    setup_server_dirs
    upload_files
    setup_backend
    setup_pm2
    configure_openlitespeed
    test_deployment
    show_summary
    
    echo -e "\n${GREEN}✅ Deployment process completed!${NC}"
}

# Run main
main

