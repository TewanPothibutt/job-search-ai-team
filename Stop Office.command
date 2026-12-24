#!/bin/bash
# Double-click to close the Job Search Village web page server (port 8765).
# This does NOT stop the AI team's scheduled runs - see README.md for that.
PIDS=$(lsof -ti tcp:8765)
if [ -n "$PIDS" ]; then kill $PIDS && echo "Village office stopped."; else echo "Village office was not running."; fi
sleep 2
