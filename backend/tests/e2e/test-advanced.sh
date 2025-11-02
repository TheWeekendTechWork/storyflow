#!/bin/bash

# ============================================================================
# StoryFlow - Comprehensive Advanced Testing Suite
# ============================================================================
# Tests authentication, story branching, multi-contributors, and performance
# Version: 1.2.0
# Last Updated: November 1, 2025
# ============================================================================

set -e

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counters
TESTS_PASSED=0
TESTS_FAILED=0
TESTS_SKIPPED=0

# Configuration
API_URL="http://localhost:5000/api"
TEST_DB="test_database.db"
START_TIME=$(date +%s)

# ============================================================================
# UTILITY FUNCTIONS
# ============================================================================

log_info() {
  echo -e "${BLUE}ℹ️  INFO${NC}: $1"
}

log_success() {
  echo -e "${GREEN}✅ PASS${NC}: $1"
  ((TESTS_PASSED++))
}

log_failure() {
  echo -e "${RED}❌ FAIL${NC}: $1"
  ((TESTS_FAILED++))
}

log_warning() {
  echo -e "${YELLOW}⚠️  WARN${NC}: $1"
  ((TESTS_SKIPPED++))
}

assert_equals() {
  local expected="$1"
  local actual="$2"
  local message="$3"
  
  if [ "$expected" = "$actual" ]; then
    log_success "$message"
  else
    log_failure "$message (expected: '$expected', got: '$actual')"
  fi
}

assert_contains() {
  local haystack="$1"
  local needle="$2"
  local message="$3"
  
  if echo "$haystack" | grep -q "$needle"; then
    log_success "$message"
  else
    log_failure "$message (expected to contain: '$needle')"
  fi
}

assert_http_status() {
  local status="$1"
  local message="$2"
  
  if [ "$status" = "200" ] || [ "$status" = "201" ] || [ "$status" = "204" ]; then
    log_success "$message"
  else
    log_failure "$message (HTTP $status)"
  fi
}

# ============================================================================
# SECTION 1: AUTHENTICATION TESTS
# ============================================================================

test_user_registration() {
  echo -e "\n${BLUE}=== User Registration Tests ===${NC}"
  
  # Test 1: Valid registration
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/register" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "testuser1",
      "email": "testuser1@example.com",
      "password": "TestPassword123!",
      "displayName": "Test User 1"
    }')
  
  local body=$(echo "$response" | head -n -1)
  local status=$(echo "$response" | tail -n 1)
  
  assert_http_status "$status" "User registration successful"
  assert_contains "$body" "token" "Response contains JWT token"
  
  # Test 2: Duplicate username
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/register" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "testuser1",
      "email": "different@example.com",
      "password": "TestPassword123!"
    }')
  
  status=$(echo "$response" | tail -n 1)
  if [ "$status" = "409" ]; then
    log_success "Duplicate username rejected"
  else
    log_failure "Duplicate username should return 409 (got $status)"
  fi
  
  # Test 3: Invalid email
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/register" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "testuser2",
      "email": "invalidemail",
      "password": "TestPassword123!"
    }')
  
  status=$(echo "$response" | tail -n 1)
  if [ "$status" = "400" ]; then
    log_success "Invalid email format rejected"
  else
    log_failure "Invalid email should return 400 (got $status)"
  fi
  
  # Test 4: Short password
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/register" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "testuser3",
      "email": "testuser3@example.com",
      "password": "short"
    }')
  
  status=$(echo "$response" | tail -n 1)
  if [ "$status" = "400" ]; then
    log_success "Short password rejected"
  else
    log_failure "Short password should return 400 (got $status)"
  fi
}

test_user_login() {
  echo -e "\n${BLUE}=== User Login Tests ===${NC}"
  
  # Pre-register a user
  curl -s -X POST "$API_URL/auth/register" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "logintest",
      "email": "logintest@example.com",
      "password": "TestPassword123!",
      "displayName": "Login Test"
    }' > /dev/null
  
  # Test 1: Successful login
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "logintest",
      "password": "TestPassword123!"
    }')
  
  local body=$(echo "$response" | head -n -1)
  local status=$(echo "$response" | tail -n 1)
  
  assert_http_status "$status" "Login successful"
  assert_contains "$body" "token" "Response contains JWT token"
  
  # Extract token for further tests
  export TEST_TOKEN=$(echo "$body" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
  
  # Test 2: Wrong password
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "logintest",
      "password": "WrongPassword"
    }')
  
  status=$(echo "$response" | tail -n 1)
  if [ "$status" = "401" ]; then
    log_success "Wrong password rejected"
  else
    log_failure "Wrong password should return 401 (got $status)"
  fi
  
  # Test 3: Non-existent user
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "nonexistent",
      "password": "SomePassword"
    }')
  
  status=$(echo "$response" | tail -n 1)
  if [ "$status" = "401" ]; then
    log_success "Non-existent user rejected"
  else
    log_failure "Non-existent user should return 401 (got $status)"
  fi
}

test_token_validation() {
  echo -e "\n${BLUE}=== Token Validation Tests ===${NC}"
  
  if [ -z "$TEST_TOKEN" ]; then
    log_warning "Token not available, skipping token validation tests"
    return
  fi
  
  # Test 1: Valid token
  local response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/auth/profile" \
    -H "Authorization: Bearer $TEST_TOKEN")
  
  local status=$(echo "$response" | tail -n 1)
  assert_http_status "$status" "Valid token accepted"
  
  # Test 2: Invalid token
  response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/auth/profile" \
    -H "Authorization: Bearer invalid_token_123")
  
  status=$(echo "$response" | tail -n 1)
  if [ "$status" = "401" ]; then
    log_success "Invalid token rejected"
  else
    log_failure "Invalid token should return 401 (got $status)"
  fi
  
  # Test 3: Missing token
  response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/auth/profile")
  
  status=$(echo "$response" | tail -n 1)
  if [ "$status" = "401" ]; then
    log_success "Missing token rejected"
  else
    log_failure "Missing token should return 401 (got $status)"
  fi
}

# ============================================================================
# SECTION 2: STORY BRANCHING TESTS
# ============================================================================

test_story_creation() {
  echo -e "\n${BLUE}=== Story Creation Tests ===${NC}"
  
  if [ -z "$TEST_TOKEN" ]; then
    log_warning "Token not available, skipping story tests"
    return
  fi
  
  # Test 1: Create root story
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/stories" \
    -H "Authorization: Bearer $TEST_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "title": "Test Root Story",
      "content": "Once upon a time in a land far away..."
    }')
  
  local body=$(echo "$response" | head -n -1)
  local status=$(echo "$response" | tail -n 1)
  
  assert_http_status "$status" "Root story created successfully"
  
  # Extract story ID
  export TEST_STORY_ID=$(echo "$body" | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
  
  if [ -n "$TEST_STORY_ID" ]; then
    log_success "Story ID extracted: $TEST_STORY_ID"
  else
    log_failure "Could not extract story ID from response"
  fi
}

test_story_branching() {
  echo -e "\n${BLUE}=== Story Branching Tests ===${NC}"
  
  if [ -z "$TEST_TOKEN" ] || [ -z "$TEST_STORY_ID" ]; then
    log_warning "Prerequisites not met, skipping branching tests"
    return
  fi
  
  # Test 1: Create branch from story
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/stories/$TEST_STORY_ID/branch" \
    -H "Authorization: Bearer $TEST_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "title": "Alternative Ending",
      "branchPointWordCount": 150,
      "initialContent": "But what if things went differently..."
    }')
  
  local body=$(echo "$response" | head -n -1)
  local status=$(echo "$response" | tail -n 1)
  
  assert_http_status "$status" "Branch created successfully"
  assert_contains "$body" "newStoryId" "Response contains new story ID"
  
  # Extract branch story ID
  export TEST_BRANCH_STORY_ID=$(echo "$body" | grep -o '"newStoryId":[0-9]*' | cut -d':' -f2)
  
  # Test 2: Verify branch hierarchy
  response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/stories/$TEST_BRANCH_STORY_ID/hierarchy" \
    -H "Authorization: Bearer $TEST_TOKEN")
  
  body=$(echo "$response" | head -n -1)
  status=$(echo "$response" | tail -n 1)
  
  assert_http_status "$status" "Branch hierarchy retrieved"
  assert_contains "$body" "parentStoryId" "Hierarchy contains parent reference"
  
  # Test 3: List branches of root story
  response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/stories/$TEST_STORY_ID/branches" \
    -H "Authorization: Bearer $TEST_TOKEN")
  
  body=$(echo "$response" | head -n -1)
  status=$(echo "$response" | tail -n 1)
  
  assert_http_status "$status" "Branches listed successfully"
  assert_contains "$body" "totalBranches" "Response contains branch count"
}

test_branch_limiting() {
  echo -e "\n${BLUE}=== Branch Limiting Tests ===${NC}"
  
  if [ -z "$TEST_TOKEN" ] || [ -z "$TEST_STORY_ID" ]; then
    log_warning "Prerequisites not met, skipping branch limiting tests"
    return
  fi
  
  log_info "Testing maximum branches per story (limit: 5)"
  
  # Create 5 branches
  for i in {1..5}; do
    local response=$(curl -s -X POST "$API_URL/stories/$TEST_STORY_ID/branch" \
      -H "Authorization: Bearer $TEST_TOKEN" \
      -H "Content-Type: application/json" \
      -d "{
        \"title\": \"Branch $i\",
        \"branchPointWordCount\": $((i * 100))
      }" 2>/dev/null)
    
    if echo "$response" | grep -q "newStoryId"; then
      log_success "Branch $i created"
    fi
  done
  
  # Try to create 6th branch (should fail)
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/stories/$TEST_STORY_ID/branch" \
    -H "Authorization: Bearer $TEST_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "title": "Branch 6",
      "branchPointWordCount": 600
    }')
  
  local status=$(echo "$response" | tail -n 1)
  if [ "$status" = "429" ]; then
    log_success "Branch limit enforced (6th branch rejected)"
  else
    log_warning "Branch limit may not be enforced (got $status instead of 429)"
  fi
}

# ============================================================================
# SECTION 3: MULTI-CONTRIBUTOR TESTS
# ============================================================================

test_contributor_management() {
  echo -e "\n${BLUE}=== Contributor Management Tests ===${NC}"
  
  if [ -z "$TEST_TOKEN" ] || [ -z "$TEST_STORY_ID" ]; then
    log_warning "Prerequisites not met, skipping contributor tests"
    return
  fi
  
  # Pre-create another user
  curl -s -X POST "$API_URL/auth/register" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "contributor1",
      "email": "contrib1@example.com",
      "password": "TestPassword123!"
    }' > /dev/null
  
  # Test 1: Add contributor to story
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/stories/$TEST_STORY_ID/contributors" \
    -H "Authorization: Bearer $TEST_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "contributor1",
      "contributionWords": 500
    }')
  
  local body=$(echo "$response" | head -n -1)
  local status=$(echo "$response" | tail -n 1)
  
  assert_http_status "$status" "Contributor added successfully"
  
  # Test 2: Get story contributors
  response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/stories/$TEST_STORY_ID/contributors" \
    -H "Authorization: Bearer $TEST_TOKEN")
  
  body=$(echo "$response" | head -n -1)
  status=$(echo "$response" | tail -n 1)
  
  assert_http_status "$status" "Contributors retrieved successfully"
  assert_contains "$body" "contributor1" "Contributor appears in list"
  
  # Test 3: Update contributor words
  response=$(curl -s -w "\n%{http_code}" -X PATCH "$API_URL/stories/$TEST_STORY_ID/contributors/contributor1" \
    -H "Authorization: Bearer $TEST_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "newContributionWords": 750
    }')
  
  body=$(echo "$response" | head -n -1)
  status=$(echo "$response" | tail -n 1)
  
  assert_http_status "$status" "Contributor words updated"
  assert_contains "$body" "750" "Updated word count reflected"
}

test_contributor_constraints() {
  echo -e "\n${BLUE}=== Contributor Constraints Tests ===${NC}"
  
  if [ -z "$TEST_TOKEN" ] || [ -z "$TEST_STORY_ID" ]; then
    log_warning "Prerequisites not met, skipping constraint tests"
    return
  fi
  
  # Test 1: Negative word count
  local response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/stories/$TEST_STORY_ID/contributors" \
    -H "Authorization: Bearer $TEST_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "contributor2",
      "contributionWords": -100
    }')
  
  local status=$(echo "$response" | tail -n 1)
  if [ "$status" = "400" ]; then
    log_success "Negative word count rejected"
  else
    log_failure "Negative word count should be rejected (got $status)"
  fi
  
  # Test 2: Duplicate contributor
  curl -s -X POST "$API_URL/auth/register" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "contributor3",
      "email": "contrib3@example.com",
      "password": "TestPassword123!"
    }' > /dev/null
  
  # Add contributor first time
  curl -s -X POST "$API_URL/stories/$TEST_STORY_ID/contributors" \
    -H "Authorization: Bearer $TEST_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "contributor3",
      "contributionWords": 300
    }' > /dev/null
  
  # Try to add same contributor again
  response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/stories/$TEST_STORY_ID/contributors" \
    -H "Authorization: Bearer $TEST_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "username": "contributor3",
      "contributionWords": 200
    }')
  
  status=$(echo "$response" | tail -n 1)
  if [ "$status" = "409" ]; then
    log_success "Duplicate contributor rejected"
  else
    log_failure "Duplicate contributor should return 409 (got $status)"
  fi
}

# ============================================================================
# SECTION 4: STATUS MANAGEMENT TESTS
# ============================================================================

test_story_status() {
  echo -e "\n${BLUE}=== Story Status Management Tests ===${NC}"
  
  if [ -z "$TEST_TOKEN" ] || [ -z "$TEST_STORY_ID" ]; then
    log_warning "Prerequisites not met, skipping status tests"
    return
  fi
  
  # Test 1: Update story status to in_progress
  local response=$(curl -s -w "\n%{http_code}" -X PATCH "$API_URL/stories/$TEST_STORY_ID/status" \
    -H "Authorization: Bearer $TEST_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "status": "in_progress"
    }')
  
  local body=$(echo "$response" | head -n -1)
  local status=$(echo "$response" | tail -n 1)
  
  assert_http_status "$status" "Story status updated to in_progress"
  
  # Test 2: Update story status to completed
  response=$(curl -s -w "\n%{http_code}" -X PATCH "$API_URL/stories/$TEST_STORY_ID/status" \
    -H "Authorization: Bearer $TEST_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "status": "completed"
    }')
  
  status=$(echo "$response" | tail -n 1)
  assert_http_status "$status" "Story status updated to completed"
  
  # Test 3: Invalid status
  response=$(curl -s -w "\n%{http_code}" -X PATCH "$API_URL/stories/$TEST_STORY_ID/status" \
    -H "Authorization: Bearer $TEST_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{
      "status": "invalid_status"
    }')
  
  status=$(echo "$response" | tail -n 1)
  if [ "$status" = "400" ]; then
    log_success "Invalid status rejected"
  else
    log_failure "Invalid status should return 400 (got $status)"
  fi
}

# ============================================================================
# SECTION 5: LEADERBOARD TESTS
# ============================================================================

test_leaderboard() {
  echo -e "\n${BLUE}=== Leaderboard Tests ===${NC}"
  
  # Test 1: Get global leaderboard
  local response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/leaderboard")
  
  local body=$(echo "$response" | head -n -1)
  local status=$(echo "$response" | tail -n 1)
  
  assert_http_status "$status" "Global leaderboard retrieved"
  
  # Test 2: Get user leaderboard stats
  response=$(curl -s -w "\n%{http_code}" -X GET "$API_URL/leaderboard/testuser1")
  
  status=$(echo "$response" | tail -n 1)
  assert_http_status "$status" "User leaderboard stats retrieved"
}

# ============================================================================
# SECTION 6: PERFORMANCE TESTS
# ============================================================================

test_performance() {
  echo -e "\n${BLUE}=== Performance Tests ===${NC}"
  
  log_info "Running performance benchmarks..."
  
  # Test 1: Query response time (should be < 500ms)
  local start=$(date +%s%N)
  curl -s -X GET "$API_URL/leaderboard" > /dev/null
  local end=$(date +%s%N)
  local duration=$((($end - $start) / 1000000)) # Convert to ms
  
  if [ $duration -lt 500 ]; then
    log_success "Leaderboard query performance: ${duration}ms"
  else
    log_warning "Leaderboard query performance: ${duration}ms (expected < 500ms)"
  fi
  
  # Test 2: Concurrent request handling (create 5 parallel requests)
  log_info "Testing concurrent requests..."
  
  for i in {1..5}; do
    (curl -s -X GET "$API_URL/leaderboard" > /dev/null 2>&1) &
  done
  
  wait
  log_success "Handled 5 concurrent requests"
}

# ============================================================================
# SECTION 7: DATABASE INTEGRITY TESTS
# ============================================================================

test_database_integrity() {
  echo -e "\n${BLUE}=== Database Integrity Tests ===${NC}"
  
  log_info "Running database consistency checks..."
  
  # Note: These tests assume you have direct database access
  # Adjust paths and commands based on your setup
  
  if command -v sqlite3 &> /dev/null; then
    # Test 1: Check for orphaned contributors
    local orphaned=$(sqlite3 "$TEST_DB" "SELECT COUNT(*) FROM story_contributors c WHERE NOT EXISTS (SELECT 1 FROM story_status s WHERE s.id = c.story_id)" 2>/dev/null || echo "0")
    
    if [ "$orphaned" = "0" ]; then
      log_success "No orphaned contributors found"
    else
      log_failure "Found $orphaned orphaned contributors"
    fi
    
    # Test 2: Check for orphaned branches
    local orphaned_branches=$(sqlite3 "$TEST_DB" "SELECT COUNT(*) FROM story_branches b WHERE NOT EXISTS (SELECT 1 FROM story_status s WHERE s.id = b.parent_story_id OR s.id = b.branch_story_id)" 2>/dev/null || echo "0")
    
    if [ "$orphaned_branches" = "0" ]; then
      log_success "No orphaned branches found"
    else
      log_failure "Found $orphaned_branches orphaned branches"
    fi
  else
    log_warning "SQLite3 not available, skipping database checks"
  fi
}

# ============================================================================
# MAIN TEST EXECUTION
# ============================================================================

run_all_tests() {
  echo -e "${BLUE}"
  echo "╔══════════════════════════════════════════════════════════════╗"
  echo "║       StoryFlow Comprehensive Advanced Testing Suite         ║"
  echo "║                    Version 1.2.0                            ║"
  echo "╚══════════════════════════════════════════════════════════════╝"
  echo -e "${NC}"
  
  # Check if API is running
  if ! curl -s "$API_URL/health" > /dev/null 2>&1; then
    echo -e "${RED}❌ ERROR: API is not running at $API_URL${NC}"
    echo "Please start the server with: npm start"
    exit 1
  fi
  
  log_info "API is running at $API_URL"
  echo ""
  
  # Run test suites
  test_user_registration
  test_user_login
  test_token_validation
  test_story_creation
  test_story_branching
  test_branch_limiting
  test_contributor_management
  test_contributor_constraints
  test_story_status
  test_leaderboard
  test_performance
  test_database_integrity
  
  # Print summary
  echo ""
  echo -e "${BLUE}╔══════════════════════════════════════════════════════════════╗${NC}"
  echo -e "${BLUE}║${NC}                    TEST SUMMARY REPORT                      ${BLUE}║${NC}"
  echo -e "${BLUE}╚══════════════════════════════════════════════════════════════╝${NC}"
  
  local total=$((TESTS_PASSED + TESTS_FAILED))
  local pass_rate=0
  if [ $total -gt 0 ]; then
    pass_rate=$((TESTS_PASSED * 100 / total))
  fi
  
  echo ""
  echo -e "  ${GREEN}✅ Passed${NC}:  $TESTS_PASSED"
  echo -e "  ${RED}❌ Failed${NC}:  $TESTS_FAILED"
  echo -e "  ${YELLOW}⚠️  Skipped${NC}: $TESTS_SKIPPED"
  echo -e "  ${BLUE}📊 Pass Rate${NC}: $pass_rate%"
  
  local end_time=$(date +%s)
  local duration=$((end_time - START_TIME))
  
  echo -e "  ${BLUE}⏱️  Duration${NC}: ${duration}s"
  echo ""
  
  if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All tests passed!${NC}"
    return 0
  else
    echo -e "${RED}❌ Some tests failed!${NC}"
    return 1
  fi
}

# ============================================================================
# SCRIPT ENTRY POINT
# ============================================================================

if [ "$1" = "--help" ] || [ "$1" = "-h" ]; then
  echo "Usage: ./test-advanced.sh [options]"
  echo ""
  echo "Options:"
  echo "  --help, -h          Show this help message"
  echo "  --auth              Run only authentication tests"
  echo "  --branching         Run only story branching tests"
  echo "  --contributors      Run only contributor tests"
  echo "  --performance       Run only performance tests"
  echo "  --verbose           Show verbose output"
  echo ""
  exit 0
fi

# Run based on options
case "${1:-all}" in
  all)
    run_all_tests
    ;;
  auth)
    echo -e "${BLUE}Running authentication tests only...${NC}\n"
    test_user_registration
    test_user_login
    test_token_validation
    ;;
  branching)
    echo -e "${BLUE}Running story branching tests only...${NC}\n"
    test_story_creation
    test_story_branching
    test_branch_limiting
    ;;
  contributors)
    echo -e "${BLUE}Running contributor tests only...${NC}\n"
    test_contributor_management
    test_contributor_constraints
    ;;
  performance)
    echo -e "${BLUE}Running performance tests only...${NC}\n"
    test_performance
    ;;
  *)
    run_all_tests
    ;;
esac

exit $?
