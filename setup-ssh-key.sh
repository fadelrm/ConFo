#!/usr/bin/expect -f

# Setup SSH key with password
set timeout 10
set SSH_HOST "96.9.212.72"
set SSH_USER "jixGPXKTrdtOezX0"
set SSH_PASS "gcsObp5HmFRJFzGJ"
set SSH_KEY "$env(HOME)/.ssh/content_forge_server.pub"

spawn ssh-copy-id -i $SSH_KEY -o StrictHostKeyChecking=no $SSH_USER@$SSH_HOST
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

