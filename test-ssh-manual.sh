#!/bin/bash

# Test SSH dengan manual input untuk verify password

SSH_HOST="96.9.212.72"
SSH_USER="jixGPXKTrdtOezXO"
SSH_PASS="gcsObp5HmFRJFzGJ"

echo "Testing SSH connection manually..."
echo "Please enter password when prompted:"
echo "Expected password: $SSH_PASS"

ssh -o StrictHostKeyChecking=no -o ConnectTimeout=15 $SSH_USER@$SSH_HOST "echo 'SUCCESS: SSH Connected' && pwd && whoami && hostname"

if [ $? -eq 0 ]; then
    echo "✅ SSH connection successful!"
else
    echo "❌ SSH connection failed - check password"
fi

