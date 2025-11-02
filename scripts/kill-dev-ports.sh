#!/usr/bin/env bash
set -euo pipefail

# Script to free common StoryFlow dev ports before starting dev servers.
# Safe behavior: attempt graceful SIGTERM first, wait up to 5s, then SIGKILL if still listening.

ports=(3000 5173 5174)

echo "[kill-dev-ports] checking ports: ${ports[*]}"

for port in "${ports[@]}"; do
  echo "[kill-dev-ports] -> port $port:"
  # gather PIDs listening on the port
  pids=$(lsof -iTCP:"$port" -sTCP:LISTEN -n -P 2>/dev/null | awk 'NR>1 {print $2}' | sort -u || true)

  if [ -z "${pids}" ]; then
    echo "[kill-dev-ports]    no process listening on :$port"
    continue
  fi

  for pid in $pids; do
    # try to get the command name for logging
    cmd=$(ps -p "$pid" -o comm= 2>/dev/null || true)
    echo "[kill-dev-ports]    found PID $pid (${cmd:-unknown}) listening on :$port — sending SIGTERM"
    kill "$pid" 2>/dev/null || true

    # wait up to 5 seconds for the listener to stop
    for i in 1 2 3 4 5; do
      if lsof -iTCP:"$port" -sTCP:LISTEN -n -P >/dev/null 2>&1; then
        sleep 1
      else
        break
      fi
    done

    # if still listening, force kill the original PID
    if lsof -iTCP:"$port" -sTCP:LISTEN -n -P >/dev/null 2>&1; then
      echo "[kill-dev-ports]    still listening on :$port — sending SIGKILL to $pid"
      kill -9 "$pid" 2>/dev/null || true
    else
      echo "[kill-dev-ports]    port $port freed"
    fi
  done
done

echo "[kill-dev-ports] done"
