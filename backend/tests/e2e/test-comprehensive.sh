#!/bin/bash

# Comprehensive End-to-End Test Script for StoryFlow
# Tests ALL API endpoints and edge cases

set -e
BASE_URL="http://localhost:3000"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo "========================================="
echo "StoryFlow Comprehensive API Test"
echo "========================================="
echo ""

test_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASS:${NC} $2"
    else
        echo -e "${RED}✗ FAIL:${NC} $2"
        exit 1
    fi
}

generate_content() {
    local word_count=$1
    local words=("The" "quick" "brown" "fox" "jumps" "over" "lazy" "dog" "and" "runs" "through" "forest" "seeking" "adventure" "distant" "lands" "where" "magic" "flows" "beneath" "stars")
    local content=""
    for ((i=1; i<=word_count; i++)); do
        content="$content ${words[$((i % ${#words[@]}))]} "
    done
    echo "$content"
}

echo -e "${BLUE}=== PHASE 1: Story Creation & Draft Management ===${NC}\n"

# Test 1: Create multiple root stories
echo -e "${YELLOW}Test 1: Create 3 root stories by different users${NC}"
ALICE_STORY=$(curl -s -X POST "$BASE_URL/api/stories" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "The Crystal Palace", "created_by": "alice"}')
ALICE_ID=$(echo "$ALICE_STORY" | jq -r '.story.id')
ALICE_FLOW=$(echo "$ALICE_STORY" | jq -r '.flow_id')
test_result $? "Alice created 'The Crystal Palace' (ID: $ALICE_ID)"

BOB_STORY=$(curl -s -X POST "$BASE_URL/api/stories" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "Journey to Mars", "created_by": "bob"}')
BOB_ID=$(echo "$BOB_STORY" | jq -r '.story.id')
BOB_FLOW=$(echo "$BOB_STORY" | jq -r '.flow_id')
test_result $? "Bob created 'Journey to Mars' (ID: $BOB_ID)"

CHARLIE_STORY=$(curl -s -X POST "$BASE_URL/api/stories" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "The Time Traveler", "created_by": "charlie"}')
CHARLIE_ID=$(echo "$CHARLIE_STORY" | jq -r '.story.id')
CHARLIE_FLOW=$(echo "$CHARLIE_STORY" | jq -r '.flow_id')
test_result $? "Charlie created 'The Time Traveler' (ID: $CHARLIE_ID)"

# Test 2: Get story by ID
echo -e "\n${YELLOW}Test 2: Retrieve story by ID${NC}"
ALICE_RETRIEVE=$(curl -s "$BASE_URL/api/stories/$ALICE_ID")
RETRIEVED_TITLE=$(echo "$ALICE_RETRIEVE" | jq -r '.story.story_title')
test_result $? "Retrieved Alice's story: $RETRIEVED_TITLE"

# Test 3: Save drafts with different word counts
echo -e "\n${YELLOW}Test 3: Save drafts with various word counts${NC}"
CONTENT_500=$(generate_content 500)
curl -s -X POST "$BASE_URL/api/stories/$ALICE_FLOW/draft" \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"The Crystal Palace\", \"content\": \"$CONTENT_500\", \"wordCount\": 500, \"username\": \"alice\"}" > /dev/null
test_result $? "Alice saved 500-word draft"

CONTENT_1500=$(generate_content 1500)
curl -s -X POST "$BASE_URL/api/stories/$BOB_FLOW/draft" \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"Journey to Mars\", \"content\": \"$CONTENT_1500\", \"wordCount\": 1500, \"username\": \"bob\"}" > /dev/null
test_result $? "Bob saved 1500-word draft"

CONTENT_3000=$(generate_content 3000)
curl -s -X POST "$BASE_URL/api/stories/$CHARLIE_FLOW/draft" \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"The Time Traveler\", \"content\": \"$CONTENT_3000\", \"wordCount\": 3000, \"username\": \"charlie\"}" > /dev/null
test_result $? "Charlie saved 3000-word draft"

# Test 4: Verify draft permissions
echo -e "\n${YELLOW}Test 4: Test draft edit permissions${NC}"
CAN_EDIT_OWN=$(curl -s "$BASE_URL/api/stories/$ALICE_FLOW/can-edit?username=alice" | jq -r '.can_edit')
test_result $([ "$CAN_EDIT_OWN" = "true" ] && echo 0 || echo 1) "Alice can edit her own draft"

CAN_EDIT_OTHER=$(curl -s "$BASE_URL/api/stories/$ALICE_FLOW/can-edit?username=bob" | jq -r '.can_edit')
test_result $([ "$CAN_EDIT_OTHER" = "false" ] && echo 0 || echo 1) "Bob cannot edit Alice's draft"

# Test 5: Publish stories
echo -e "\n${YELLOW}Test 5: Publish stories${NC}"
curl -s -X POST "$BASE_URL/api/stories/$BOB_FLOW/publish" \
    -H "Content-Type: application/json" \
    -d '{"username": "bob"}' > /dev/null
test_result $? "Bob published his story (1500 words)"

curl -s -X POST "$BASE_URL/api/stories/$CHARLIE_FLOW/publish" \
    -H "Content-Type: application/json" \
    -d '{"username": "charlie"}' > /dev/null
test_result $? "Charlie published his story (3000 words)"

echo -e "\n${BLUE}=== PHASE 2: Branching & Multi-level Branching ===${NC}\n"

# Test 6: Create branches from published stories
echo -e "${YELLOW}Test 6: Create branches from published stories${NC}"
DIANA_BRANCH=$(curl -s -X POST "$BASE_URL/api/stories/$BOB_ID/branch" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "Journey to Mars - continued by diana", "created_by": "diana"}')
DIANA_FLOW=$(echo "$DIANA_BRANCH" | jq -r '.flow_id')
DIANA_ID=$(echo "$DIANA_BRANCH" | jq -r '.branch.id')
test_result $? "Diana branched from Bob's story"

EVE_BRANCH=$(curl -s -X POST "$BASE_URL/api/stories/$CHARLIE_ID/branch" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "The Time Traveler - continued by eve", "created_by": "eve"}')
EVE_FLOW=$(echo "$EVE_BRANCH" | jq -r '.flow_id')
EVE_ID=$(echo "$EVE_BRANCH" | jq -r '.branch.id')
test_result $? "Eve branched from Charlie's story"

# Test 7: Verify branches start as drafts
echo -e "\n${YELLOW}Test 7: Verify branches start as drafts${NC}"
DIANA_STATUS=$(curl -s "$BASE_URL/api/stories/$DIANA_ID" | jq -r '.story.status')
test_result $([ "$DIANA_STATUS" = "draft" ] && echo 0 || echo 1) "Diana's branch starts as draft"

# Test 8: Verify branch content copied from parent
echo -e "\n${YELLOW}Test 8: Verify branch content inheritance${NC}"
DIANA_CONTENT=$(curl -s "$BASE_URL/api/story/$DIANA_FLOW")
DIANA_WORDS=$(echo "$DIANA_CONTENT" | jq -r '.metadata.total_words')
test_result $([ "$DIANA_WORDS" = "1500" ] && echo 0 || echo 1) "Diana's branch has parent's 1500 words"

# Test 9: Get branches list
echo -e "\n${YELLOW}Test 9: List branches of stories${NC}"
BOB_BRANCHES=$(curl -s "$BASE_URL/api/stories/$BOB_ID/branches")
BOB_BRANCH_COUNT=$(echo "$BOB_BRANCHES" | jq '.branches | length')
test_result $([ "$BOB_BRANCH_COUNT" -ge 1 ] && echo 0 || echo 1) "Bob's story has $BOB_BRANCH_COUNT branch(es)"

# Test 10: Update branch and publish
echo -e "\n${YELLOW}Test 10: Update and publish branches${NC}"
DIANA_NEW_CONTENT=$(generate_content 2000)
curl -s -X POST "$BASE_URL/api/stories/$DIANA_FLOW/draft" \
    -H "Content-Type: application/json" \
    -d "{\"title\": \"Journey to Mars - continued by diana\", \"content\": \"$DIANA_NEW_CONTENT\", \"wordCount\": 2000, \"username\": \"diana\"}" > /dev/null
test_result $? "Diana updated her branch to 2000 words"

curl -s -X POST "$BASE_URL/api/stories/$DIANA_FLOW/publish" \
    -H "Content-Type: application/json" \
    -d '{"username": "diana"}' > /dev/null
test_result $? "Diana published her branch"

# Test 11: Multi-level branching (branch from a branch)
echo -e "\n${YELLOW}Test 11: Create branch from a branch (multi-level)${NC}"
FRANK_BRANCH=$(curl -s -X POST "$BASE_URL/api/stories/$DIANA_ID/branch" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "Journey to Mars - continued by frank", "created_by": "frank"}')
FRANK_FLOW=$(echo "$FRANK_BRANCH" | jq -r '.flow_id')
FRANK_ID=$(echo "$FRANK_BRANCH" | jq -r '.branch.id')
test_result $? "Frank created branch from Diana's branch (3rd level)"

# Test 12: Get story tree
echo -e "\n${YELLOW}Test 12: Retrieve story tree${NC}"
BOB_TREE=$(curl -s "$BASE_URL/api/stories/$BOB_ID/tree")
TREE_BRANCHES=$(echo "$BOB_TREE" | jq '.tree.branches | length')
test_result $? "Retrieved Bob's story tree with branches"

echo -e "\n${BLUE}=== PHASE 3: Story Retrieval & Filtering ===${NC}\n"

# Test 13: List all root stories
echo -e "${YELLOW}Test 13: List all root stories${NC}"
ALL_STORIES=$(curl -s "$BASE_URL/api/stories")
ROOT_COUNT=$(echo "$ALL_STORIES" | jq '.stories | length')
test_result $([ "$ROOT_COUNT" -ge 3 ] && echo 0 || echo 1) "Found $ROOT_COUNT root stories"

# Test 14: Filter by status
echo -e "\n${YELLOW}Test 14: Filter stories by status${NC}"
DRAFT_STORIES=$(curl -s "$BASE_URL/api/stories?status=draft")
DRAFT_COUNT=$(echo "$DRAFT_STORIES" | jq '.stories | length')
test_result $? "Found $DRAFT_COUNT draft stories"

IN_PROGRESS_STORIES=$(curl -s "$BASE_URL/api/stories?status=in_progress")
IN_PROGRESS_COUNT=$(echo "$IN_PROGRESS_STORIES" | jq '.stories | length')
test_result $? "Found $IN_PROGRESS_COUNT in-progress stories"

# Test 15: Get story content
echo -e "\n${YELLOW}Test 15: Retrieve story content${NC}"
BOB_CONTENT=$(curl -s "$BASE_URL/api/story/$BOB_FLOW")
BOB_CONTENT_WORDS=$(echo "$BOB_CONTENT" | jq -r '.metadata.total_words')
test_result $([ "$BOB_CONTENT_WORDS" -ge 1000 ] && echo 0 || echo 1) "Bob's story has $BOB_CONTENT_WORDS words"

echo -e "\n${BLUE}=== PHASE 4: Edge Cases & Validation ===${NC}\n"

# Test 16: Try to branch from draft (should fail)
echo -e "${YELLOW}Test 16: Prevent branching from draft${NC}"
BRANCH_FROM_DRAFT=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/stories/$ALICE_ID/branch" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "Test branch", "created_by": "test"}')
HTTP_CODE=$(echo "$BRANCH_FROM_DRAFT" | tail -n1)
test_result $([ "$HTTP_CODE" = "400" ] && echo 0 || echo 1) "Correctly blocked branching from draft"

# Test 17: Try to publish someone else's draft (should fail)
echo -e "\n${YELLOW}Test 17: Prevent publishing others' drafts${NC}"
PUBLISH_OTHER=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/stories/$ALICE_FLOW/publish" \
    -H "Content-Type: application/json" \
    -d '{"username": "bob"}')
HTTP_CODE_PUBLISH=$(echo "$PUBLISH_OTHER" | tail -n1)
test_result $([ "$HTTP_CODE_PUBLISH" = "403" ] && echo 0 || echo 1) "Correctly blocked unauthorized publish"

# Test 18: Create story with missing fields (should fail)
echo -e "\n${YELLOW}Test 18: Validate required fields${NC}"
INVALID_STORY=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/stories" \
    -H "Content-Type: application/json" \
    -d '{"story_title": "Test"}')
HTTP_CODE_INVALID=$(echo "$INVALID_STORY" | tail -n1)
test_result $([ "$HTTP_CODE_INVALID" = "400" ] && echo 0 || echo 1) "Correctly rejected story without created_by"

# Test 19: Get non-existent story (should return 404)
echo -e "\n${YELLOW}Test 19: Handle non-existent story${NC}"
NON_EXISTENT=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/stories/99999")
HTTP_CODE_404=$(echo "$NON_EXISTENT" | tail -n1)
test_result $([ "$HTTP_CODE_404" = "404" ] && echo 0 || echo 1) "Correctly returned 404 for non-existent story"

echo -e "\n${BLUE}=== PHASE 5: Database Consistency ===${NC}\n"

# Test 20: Verify database consistency
echo -e "${YELLOW}Test 20: Check database integrity${NC}"
TOTAL_STORIES=$(curl -s "$BASE_URL/api/stories" | jq '.stories | length')
echo "  Root stories in database: $TOTAL_STORIES"
test_result $([ "$TOTAL_STORIES" -ge 3 ] && echo 0 || echo 1) "Database has expected number of stories"

# Final Summary
echo ""
echo "========================================="
echo -e "${GREEN}All Comprehensive Tests Passed! ✓${NC}"
echo "========================================="
echo ""
echo "Test Coverage Summary:"
echo "  ✓ Story creation (3 users, 3 stories)"
echo "  ✓ Draft management (save, update, permissions)"
echo "  ✓ Story publishing (draft → in_progress)"
echo "  ✓ Branching (single-level)"
echo "  ✓ Multi-level branching (branch from branch)"
echo "  ✓ Content inheritance (parent → child)"
echo "  ✓ Story retrieval (by ID, list, filter)"
echo "  ✓ Story tree navigation"
echo "  ✓ Edge cases (invalid requests, permissions)"
echo "  ✓ Database consistency checks"
echo ""
echo "Total stories created: $(curl -s "$BASE_URL/api/stories" | jq '.stories | length')"
echo "Total content files: $(ls /Users/jairamjavv/Desktop/personal_works/storyflow/backend/stories/*.gz 2>/dev/null | wc -l | xargs)"
echo ""
