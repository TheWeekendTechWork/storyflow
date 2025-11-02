#!/bin/bash

# Story Branching Feature Test Script
# Tests the core branching functionality using curl

BASE_URL="http://localhost:3000"

echo "🧪 Testing Story Branching Feature"
echo "=================================================="

# Step 1: Create root story
echo -e "\n1️⃣  Creating Root Story..."
ROOT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/stories" \
  -H "Content-Type: application/json" \
  -d '{"story_title":"The Time Travelers Dilemma","created_by":"alice"}')

echo "$ROOT_RESPONSE" | python3 -m json.tool
ROOT_ID=$(echo "$ROOT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['story']['id'])")
echo "✓ Root story created with ID: $ROOT_ID"

# Step 2: List all root stories
echo -e "\n2️⃣  Listing All Root Stories..."
curl -s "$BASE_URL/api/stories" | python3 -m json.tool

# Step 3: Create first branch
echo -e "\n3️⃣  Creating First Branch..."
BRANCH1_RESPONSE=$(curl -s -X POST "$BASE_URL/api/stories/$ROOT_ID/branch" \
  -H "Content-Type: application/json" \
  -d '{"story_title":"The Alternate Timeline","created_by":"bob"}')

echo "$BRANCH1_RESPONSE" | python3 -m json.tool
BRANCH1_ID=$(echo "$BRANCH1_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['branch']['id'])")
echo "✓ First branch created with ID: $BRANCH1_ID"

# Step 4: Create second branch
echo -e "\n4️⃣  Creating Second Branch..."
BRANCH2_RESPONSE=$(curl -s -X POST "$BASE_URL/api/stories/$ROOT_ID/branch" \
  -H "Content-Type: application/json" \
  -d '{"story_title":"The Peaceful Resolution","created_by":"charlie"}')

echo "$BRANCH2_RESPONSE" | python3 -m json.tool
BRANCH2_ID=$(echo "$BRANCH2_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['branch']['id'])")
echo "✓ Second branch created with ID: $BRANCH2_ID"

# Step 5: List branches
echo -e "\n5️⃣  Listing Branches of Root Story..."
curl -s "$BASE_URL/api/stories/$ROOT_ID/branches" | python3 -m json.tool

# Step 6: Get story tree
echo -e "\n6️⃣  Getting Story Tree..."
curl -s "$BASE_URL/api/stories/$ROOT_ID/tree" | python3 -m json.tool

# Step 7: Add contributor
echo -e "\n7️⃣  Adding Contributor..."
curl -s -X POST "$BASE_URL/api/stories/$ROOT_ID/contributors" \
  -H "Content-Type: application/json" \
  -d '{"username":"david"}' | python3 -m json.tool

# Step 8: List contributors
echo -e "\n8️⃣  Listing Contributors..."
curl -s "$BASE_URL/api/stories/$ROOT_ID/contributors" | python3 -m json.tool

# Step 9: Vote to cancel
echo -e "\n9️⃣  Testing Cancellation Voting..."
curl -s -X POST "$BASE_URL/api/stories/$BRANCH1_ID/cancel-vote" \
  -H "Content-Type: application/json" \
  -d '{"username":"bob","vote":"cancel"}' | python3 -m json.tool

# Step 10: Get updated root story
echo -e "\n🔟 Getting Updated Root Story..."
curl -s "$BASE_URL/api/stories/$ROOT_ID" | python3 -m json.tool

echo -e "\n=================================================="
echo "✅ All tests completed!"
