#!/bin/bash
# Makes the seven app screens for the home page from the app's own store test, with the invented sample coffees only.
# Run on a Mac with Xcode, in Terminal:   tools/screenshots.sh <path to roastfolio-ios>
# Uses a simulator of its own (iPhone 17 Pro, 1206 x 2622) and deletes it afterwards.
set -euo pipefail
app=${1:?"Usage: tools/screenshots.sh <path to roastfolio-ios>"}
app=$(cd "$app" && pwd)
site=$(cd "$(dirname "$0")/.." && pwd)
out=$site/assets/screens
work=$(mktemp -d)
sim=$(xcrun simctl create roastfolio-web "iPhone 17 Pro" | tail -1)
trap 'xcrun simctl shutdown "$sim" 2>/dev/null; xcrun simctl delete "$sim"; rm -rf "$work"' EXIT
xcrun simctl boot "$sim"
xcrun simctl status_bar "$sim" override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
TEST_RUNNER_SCREENSHOTS=$work/shots xcodebuild test -quiet -project "$app/Kaffee.xcodeproj" -scheme Kaffee \
  -destination "id=$sim" -derivedDataPath "$work/data" -parallel-testing-enabled NO \
  -only-testing:KaffeeUITests/ScreenshotTests/testEnglishStore
mkdir -p "$out"
n=0
for shot in 1-shelf 2-coffee 3-grindPanel 4-dose 5-time 6-factor 7-editRating; do
  n=$((n + 1))
  src=$(ls "$work/shots/en/$shot".png)
  sips -s format jpeg -s formatOptions 78 --resampleWidth 640 "$src" --out "$out/$n.jpg" >/dev/null
  echo "$out/$n.jpg"
done
echo "Done. Now run: python3 build.py"
