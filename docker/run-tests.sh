#!/bin/bash
# Runs the tests inside the container. Anything after the script name goes to "playwright test".
# WATCH=1 runs them headed on a virtual screen that noVNC shows at http://localhost:6080/vnc.html
set -u
cd /app

save_reports() {
  [ -d /output ] || return 0
  for item in playwright-report allure-results test-results results.xml; do
    [ -e "$item" ] || continue
    rm -rf "/output/$item"
    cp -r "$item" /output/
  done
}

args=("$@")

if [ "${WATCH:-0}" = "1" ]; then
  # API tests have no browser to show, so a watch run leaves them out.
  args=()
  has_project=0
  for arg in "$@"; do
    case "$arg" in
      --project=*-api) continue ;;
      --project=*) has_project=1 ;;
    esac
    args+=("$arg")
  done
  [ "$has_project" = "1" ] || args+=('--project=*-ui*')

  export DISPLAY=:99
  Xvfb :99 -screen 0 1440x900x24 -nolisten tcp > /tmp/xvfb.log 2>&1 &
  for _ in $(seq 1 50); do [ -e /tmp/.X11-unix/X99 ] && break; sleep 0.1; done
  fluxbox > /tmp/fluxbox.log 2>&1 &
  x11vnc -display :99 -forever -shared -nopw -localhost -rfbport 5900 -quiet > /tmp/x11vnc.log 2>&1 &
  websockify --web /usr/share/novnc 6080 localhost:5900 > /tmp/novnc.log 2>&1 &

  ready=0
  for _ in $(seq 1 100); do
    if (exec 3<> /dev/tcp/127.0.0.1/6080) 2>/dev/null && (exec 3<> /dev/tcp/127.0.0.1/5900) 2>/dev/null; then ready=1; break; fi
    sleep 0.1
  done
  if [ "$ready" != "1" ]; then
    echo "noVNC did not start:"; tail -n 20 /tmp/xvfb.log /tmp/x11vnc.log /tmp/novnc.log
    exit 1
  fi

  echo "=================================================================="
  echo " Watch the tests: http://localhost:6080/vnc.html?autoconnect=1&resize=scale"
  echo " They start in ${WATCH_DELAY:-15} seconds."
  echo "=================================================================="
  sleep "${WATCH_DELAY:-15}"
  # One test at a time, so the windows do not cover each other.
  args+=(--headed --workers=1)
fi

npx playwright test ${args[@]+"${args[@]}"}
result=$?
save_reports
exit $result
