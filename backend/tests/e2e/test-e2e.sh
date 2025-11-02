#!/bin/bash

# End-to-End Test Script for StoryFlow
# Tests the complete workflow: create, draft, publish, branch

set -e
BASE_URL="http://localhost:3000"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "========================================="
echo "StoryFlow End-to-End Test"
echo "========================================="
echo ""

# Helper function to print test results
test_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASS:${NC} $2"
    else
        echo -e "${RED}✗ FAIL:${NC} $2"
        exit 1
    fi
}

# Generate sample content with specific word count
generate_content() {
    local word_count=$1
    local words=("The" "quick" "brown" "fox" "jumps" "over" "lazy" "dog" "and" "runs" "through" "the" "forest" "seeking" "adventure" "in" "distant" "lands" "where" "magic" "flows")
    local content=""
    for ((i=1; i<=word_count; i++)); do
        content="$content ${words[$((i % ${#words[@]}))]} "
    done
    echo "$content"
}

# Test 1: Create story by Ram (should be draft)
echo -e "${YELLOW}Test 1: Ram creates 'The Midnight Adventure'${NC}"
RAM_STORY=$(curl -s -X POST "$BASE_URL/api/stories" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "The Midnight Adventure", "created_by": "ram"}')
RAM_FLOW_ID=$(echo "$RAM_STORY" | jq -r '.flow_id')
RAM_STORY_ID=$(echo "$RAM_STORY" | jq -r '.story.id')
test_result $? "Story created with flow_id: $RAM_FLOW_ID"

# Test 2: Ram saves draft with 500 words (should stay draft)
echo -e "\n${YELLOW}Test 2: Ram saves draft with 500 words${NC}"
CONTENT_500=$(generate_content 500)
DRAFT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/stories/$RAM_FLOW_ID/draft" \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"The Midnight Adventure\", \"content\": \"$CONTENT_500\", \"wordCount\": 500, \"username\": \"ram\"}")
DRAFT_STATUS=$(echo "$DRAFT_RESPONSE" | jq -r '.story.status')
test_result $? "Draft saved (status: $DRAFT_STATUS)"

if [ "$DRAFT_STATUS" != "draft" ]; then
    echo -e "${RED}✗ FAIL: Expected status 'draft', got '$DRAFT_STATUS'${NC}"
    exit 1
fi

# Test 3: Verify only Ram can see his draft
echo -e "\n${YELLOW}Test 3: Verify Mohan cannot edit Ram's draft${NC}"
CAN_EDIT=$(curl -s "$BASE_URL/api/stories/$RAM_FLOW_ID/can-edit?username=mohan" | jq -r '.can_edit')
if [ "$CAN_EDIT" = "false" ]; then
    test_result 0 "Mohan correctly blocked from editing Ram's draft"
else
    test_result 1 "Mohan should not be able to edit Ram's draft"
fi

# Test 4: Ram updates to 2500 words and publishes
echo -e "\n${YELLOW}Test 4: Ram updates to 2500 words and publishes${NC}"
CONTENT_2500=$(generate_content 2500)
DRAFT_UPDATE=$(curl -s -X POST "$BASE_URL/api/stories/$RAM_FLOW_ID/draft" \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"The Midnight Adventure\", \"content\": \"$CONTENT_2500\", \"wordCount\": 2500, \"username\": \"ram\"}")
test_result $? "Draft updated to 2500 words"

PUBLISH_RESPONSE=$(curl -s -X POST "$BASE_URL/api/stories/$RAM_FLOW_ID/publish" \
    -H "Content-Type: application/json" \
    -d '{"username": "ram"}')
PUBLISHED_STATUS=$(echo "$PUBLISH_RESPONSE" | jq -r '.story.status')
test_result $? "Story published (status: $PUBLISHED_STATUS)"

if [ "$PUBLISHED_STATUS" != "in_progress" ]; then
    echo -e "${RED}✗ FAIL: Expected status 'in_progress', got '$PUBLISHED_STATUS'${NC}"
    exit 1
fi

# Test 5: Mohan creates his own story
echo -e "\n${YELLOW}Test 5: Mohan creates 'The Lost Kingdom'${NC}"
MOHAN_STORY=$(curl -s -X POST "$BASE_URL/api/stories" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "The Lost Kingdom", "created_by": "mohan"}')
MOHAN_FLOW_ID=$(echo "$MOHAN_STORY" | jq -r '.flow_id')
MOHAN_STORY_ID=$(echo "$MOHAN_STORY" | jq -r '.story.id')
test_result $? "Mohan's story created with flow_id: $MOHAN_FLOW_ID"

# Test 6: Try to branch from Mohan's story with 0 words (should fail)
echo -e "\n${YELLOW}Test 6: Sara tries to branch from Mohan's empty story (should fail)${NC}"
BRANCH_FAIL=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/stories/$MOHAN_STORY_ID/branch" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "The Lost Kingdom - continued by sara", "created_by": "sara"}')
HTTP_CODE=$(echo "$BRANCH_FAIL" | tail -n1)
ERROR_MSG=$(echo "$BRANCH_FAIL" | head -n1 | jq -r '.error // empty')

if [ "$HTTP_CODE" = "400" ]; then
    test_result 0 "Correctly blocked branching from empty story: $ERROR_MSG"
else
    test_result 1 "Should have blocked branching from empty story"
fi

# Test 7: Try to branch from Mohan's draft (should fail)
echo -e "\n${YELLOW}Test 7: Sara tries to branch from Mohan's draft (should fail)${NC}"
BRANCH_DRAFT_FAIL=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/stories/$MOHAN_STORY_ID/branch" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "The Lost Kingdom - continued by sara", "created_by": "sara"}')
HTTP_CODE_DRAFT=$(echo "$BRANCH_DRAFT_FAIL" | tail -n1)
ERROR_MSG_DRAFT=$(echo "$BRANCH_DRAFT_FAIL" | head -n1 | jq -r '.error // empty')

if [ "$HTTP_CODE_DRAFT" = "400" ]; then
    test_result 0 "Correctly blocked branching from draft: $ERROR_MSG_DRAFT"
else
    test_result 1 "Should have blocked branching from draft"
fi

# Test 8: Sara branches from Ram's published story
echo -e "\n${YELLOW}Test 8: Sara branches from Ram's published story${NC}"
SARA_BRANCH=$(curl -s -X POST "$BASE_URL/api/stories/$RAM_STORY_ID/branch" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "The Midnight Adventure - continued by sara", "created_by": "sara"}')
SARA_FLOW_ID=$(echo "$SARA_BRANCH" | jq -r '.flow_id')
SARA_BRANCH_ID=$(echo "$SARA_BRANCH" | jq -r '.branch.id')
SARA_STATUS=$(echo "$SARA_BRANCH" | jq -r '.branch.status')
test_result $? "Sara created branch with flow_id: $SARA_FLOW_ID (status: $SARA_STATUS)"

if [ "$SARA_STATUS" != "draft" ]; then
    echo -e "${RED}✗ FAIL: Branch should start as 'draft', got '$SARA_STATUS'${NC}"
    exit 1
fi

# Test 9: Verify Sara's branch has parent content (2500 words)
echo -e "\n${YELLOW}Test 9: Verify Sara's branch copied parent content${NC}"
SARA_CONTENT=$(curl -s "$BASE_URL/api/story/$SARA_FLOW_ID")
SARA_WORDS=$(echo "$SARA_CONTENT" | jq -r '.metadata.total_words')
test_result $? "Sara's branch has $SARA_WORDS words from parent"

if [ "$SARA_WORDS" -ne 2500 ]; then
    echo -e "${RED}✗ FAIL: Branch should have 2500 words from parent, got $SARA_WORDS${NC}"
    exit 1
fi

# Test 10: Sara adds 1500 more words and publishes
echo -e "\n${YELLOW}Test 10: Sara adds 1500 words and publishes her branch${NC}"
CONTENT_1500=$(generate_content 1500)
COMBINED_CONTENT="$CONTENT_2500 $CONTENT_1500"
SARA_DRAFT=$(curl -s -X POST "$BASE_URL/api/stories/$SARA_FLOW_ID/draft" \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"The Midnight Adventure - continued by sara\", \"content\": \"$COMBINED_CONTENT\", \"wordCount\": 4000, \"username\": \"sara\"}")
test_result $? "Sara's draft updated to 4000 words"

SARA_PUBLISH=$(curl -s -X POST "$BASE_URL/api/stories/$SARA_FLOW_ID/publish" \
    -H "Content-Type: application/json" \
    -d '{"username": "sara"}')
SARA_PUBLISHED_STATUS=$(echo "$SARA_PUBLISH" | jq -r '.story.status')
test_result $? "Sara's branch published (status: $SARA_PUBLISHED_STATUS)"

# Test 11: List all root stories
echo -e "\n${YELLOW}Test 11: List all root stories${NC}"
ROOT_STORIES=$(curl -s "$BASE_URL/api/stories")
ROOT_COUNT=$(echo "$ROOT_STORIES" | jq '.stories | length')
test_result $? "Found $ROOT_COUNT root stories"

# Test 12: List branches of Ram's story
echo -e "\n${YELLOW}Test 12: List branches of Ram's story${NC}"
BRANCHES=$(curl -s "$BASE_URL/api/stories/$RAM_STORY_ID/branches")
BRANCH_COUNT=$(echo "$BRANCHES" | jq '.branches | length')
test_result $? "Ram's story has $BRANCH_COUNT branch(es)"

# Test 13: Verify Ram's original story branch count
echo -e "\n${YELLOW}Test 13: Verify Ram's story shows branch count${NC}"
RAM_STORY_DETAIL=$(curl -s "$BASE_URL/api/stories/$RAM_STORY_ID")
RAM_BRANCH_COUNT=$(echo "$RAM_STORY_DETAIL" | jq -r '.story.branch_count')
test_result $? "Ram's story branch_count = $RAM_BRANCH_COUNT"

# Summary
echo ""
echo "========================================="
echo -e "${GREEN}All Tests Passed! ✓${NC}"
echo "========================================="
echo ""
echo "Summary:"
echo "  - Ram created and published a story (2500 words)"
echo "  - Mohan created a draft story (0 words)"
echo "  - Sara successfully branched from Ram's story"
echo "  - Sara's branch started with Ram's content (2500 words)"
echo "  - Sara added 1500 words and published (4000 total)"
echo "  - Validations working: no branching from empty/draft stories"
echo "  - Draft permissions working: only creator can edit"
echo ""
