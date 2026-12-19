#!/bin/sh
# usage: drive.sh <name> <mode> [extra gnhf args...]
T=/tmp/gnhf-pi-test-HmFQ; W={run-worktree}
name=$1; mode=$2; shift 2
R=$T/$name; mkdir -p $R/repo $R/home; cd $R/repo
git init -q -b main; git config user.name t; git config user.email t@example.com
echo "# fixture" > README.md; git add README.md; git commit -qm init
start=$(date +%s)
env -u GIT_DIR -u GIT_WORK_TREE HOME=$R/home GNHF_TELEMETRY=0 PATH="$T/bin:$PATH" MOCK_PI_MODE=$mode MOCK_PI_STATE=$R/state MOCK_PI_LOG=$R/pi-calls.jsonl \
  node $W/dist/cli.mjs "add a file" --agent pi --prevent-sleep off "$@" > $R/stdout.txt 2> $R/stderr.txt < /dev/null
echo "exit=$? elapsed=$(( $(date +%s) - start ))s" > $R/result.txt
git log --oneline --all > $R/gitlog.txt; git status --short > $R/gitstatus.txt
