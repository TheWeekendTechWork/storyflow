#!/usr/bin/env zsh
# clear_data.sh
# Safely delete all app table data and stored story files for local SQLite development.
# Usage:
#   ./clear_data.sh       # interactive confirmation
#   ./clear_data.sh --yes # non-interactive
#   FORCE=true ./clear_data.sh # skip confirmation

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${0}")" && pwd)"
DB_PATH="$SCRIPT_DIR/storyflow.db"
STORIES_DIR="$SCRIPT_DIR/stories"

if [[ ! -f "$DB_PATH" ]]; then
  echo "Database not found at $DB_PATH"
  exit 1
fi

if [[ "${FORCE:-}" != "true" && "${1:-}" != "--yes" ]]; then
  echo "This will DELETE ALL rows from the app database tables and REMOVE all files under:"
  echo "  $STORIES_DIR"
  echo "Make sure you have a backup if you need the data."
  printf "Are you sure you want to continue? (type 'yes' to proceed): "
  read -r confirm
  if [[ "$confirm" != "yes" ]]; then
    echo "Aborting. No changes made."
    exit 0
  fi
fi

echo "Clearing tables in $DB_PATH..."

tables=(
  flow_metadata
  leaderboards
  story_status
  story_contributors
  story_cancellation_votes
  story_branches
  story_status_backup
  bookmarks
  reading_progress
  story_tags
  story_metrics
  users
)

for t in "${tables[@]}"; do
  exists=$(sqlite3 "$DB_PATH" "SELECT name FROM sqlite_master WHERE type='table' AND name='$t';") || true
  if [[ -n "$exists" ]]; then
    echo " - Clearing table: $t"
    sqlite3 "$DB_PATH" "DELETE FROM \"$t\";"
    # Reset autoincrement counter for this table if present
    sqlite3 "$DB_PATH" "DELETE FROM sqlite_sequence WHERE name='$t';" || true
  else
    echo " - Skipping (not found): $t"
  fi
done

# Run VACUUM to reclaim space
echo "Running VACUUM..."
sqlite3 "$DB_PATH" "VACUUM;"

# Remove story files
if [[ -d "$STORIES_DIR" ]]; then
  echo "Removing story files in $STORIES_DIR..."
  # Double-check to avoid accidental root deletion
  if [[ "$STORIES_DIR" == "/" || "$STORIES_DIR" == "" ]]; then
    echo "Refusing to rm -rf /"
  else
    rm -rf "$STORIES_DIR"/* || true
  fi
else
  echo "Stories directory not found: $STORIES_DIR"
fi

echo "Done. Database cleaned and story files removed."

exit 0
