#!/usr/bin/env bash
# Commits what a job made and pushes it: publish.sh "<message>" <path>...
#
# Somebody may publish while a job runs. Git joins the two when it can. When it
# can't, what is already published stays as it is, and either
#   - JOIN (a script) puts this job's own changes on top of it, file by file, or
#   - the step says again=true: the workflow fetches once more on the newest data.
# QUIET names one file that is no news when it is the only one that changed.
set -euo pipefail
message=$1; shift
out=${GITHUB_OUTPUT:-/dev/null}
work=$(mktemp -d)
clean() { rm -rf "$work"; [ -z "${GITHUB_TOKEN:-}" ] || git remote set-url origin "https://github.com/${REPO}.git"; }
trap clean EXIT

git config user.name "github-actions[bot]"
git config user.email "github-actions[bot]@users.noreply.github.com"
[ -z "${GITHUB_TOKEN:-}" ] || git remote set-url origin "https://x-access-token:${GITHUB_TOKEN}@github.com/${REPO}.git"

save() {
  git add -- "$@"
  git diff --staged --name-only > "$work/changed.txt"
  if ! grep -qvxF -- "${QUIET:-}" "$work/changed.txt"; then
    echo "Nothing new."
    exit 0
  fi
  git commit -q -m "$message"
}

save "$@"
for attempt in 1 2 3 4 5 6; do
  if git push -q origin "HEAD:${BRANCH}"; then
    echo "Published on attempt ${attempt}."
    echo "pushed=true" >> "$out"
    exit 0
  fi
  sleep $((attempt * ${PAUSE:-3}))
  git fetch -q origin "${BRANCH}" || continue
  git reset -q --hard HEAD # what is not published must not stand in the way
  git rebase -q FETCH_HEAD && continue
  git rebase --abort || true
  if [ -z "${JOIN:-}" ]; then
    git reset -q --hard FETCH_HEAD
    echo "::notice::New data was published while this job ran: fetching again on top of it."
    echo "again=true" >> "$out"
    exit 0
  fi
  echo "Joining this job's changes with what was published meanwhile."
  i=0
  for f in "$@"; do
    i=$((i + 1))
    git show "HEAD~1:$f" > "$work/before$i" 2>/dev/null || echo '{}' > "$work/before$i"
    cp "$f" "$work/after$i" 2>/dev/null || cp "$work/before$i" "$work/after$i"
  done
  git reset -q --hard FETCH_HEAD
  i=0
  for f in "$@"; do
    i=$((i + 1))
    [ -e "$f" ] || echo '{}' > "$f"
    node "$JOIN" "$work/before$i" "$work/after$i" "$f"
  done
  save "$@"
done
echo "::error::Could not publish after 6 attempts."
exit 1
