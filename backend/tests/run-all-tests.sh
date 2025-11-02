#!/usr/bin/env bash

# =============================================================================
# StoryFlow - Unified Test Runner
# =============================================================================
# Runs all test suites in order: E2E → Integration → Stress
# Usage: bash tests/run-all-tests.sh [--skip-e2e] [--skip-integration] [--skip-stress]
# =============================================================================

set -e

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Test suite flags
RUN_E2E=true
RUN_INTEGRATION=true
RUN_STRESS=true

# Parse arguments
for arg in "$@"; do
    case $arg in
        --skip-e2e)
            RUN_E2E=false
            ;;
        --skip-integration)
            RUN_INTEGRATION=false
            ;;
        --skip-stress)
            RUN_STRESS=false
            ;;
        --help)
            echo "Usage: bash tests/run-all-tests.sh [options]"
            echo ""
            echo "Options:"
            echo "  --skip-e2e          Skip E2E tests"
            echo "  --skip-integration  Skip integration tests"
            echo "  --skip-stress       Skip stress tests"
            echo "  --help              Show this help message"
            exit 0
            ;;
    esac
done

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
BACKEND_DIR="$( cd "$SCRIPT_DIR/.." && pwd )"

echo "═══════════════════════════════════════════════════════"
echo "  StoryFlow Test Suite Runner"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "Backend Directory: $BACKEND_DIR"
echo "Test Directory: $SCRIPT_DIR"
echo ""

# Track results
TOTAL_SUITES=0
PASSED_SUITES=0
FAILED_SUITES=0
SKIPPED_SUITES=0

# =============================================================================
# Helper Functions
# =============================================================================

run_test_suite() {
    local suite_name="$1"
    local test_script="$2"
    local test_path="$BACKEND_DIR/$test_script"
    
    TOTAL_SUITES=$((TOTAL_SUITES + 1))
    
    echo "═══════════════════════════════════════════════════════"
    echo -e "${CYAN}Running: $suite_name${NC}"
    echo "═══════════════════════════════════════════════════════"
    echo ""
    
    if [ ! -f "$test_path" ]; then
        echo -e "${RED}✗ Test script not found: $test_path${NC}"
        FAILED_SUITES=$((FAILED_SUITES + 1))
        return 1
    fi
    
    # Run the test
    if bash "$test_path"; then
        echo ""
        echo -e "${GREEN}✓ $suite_name PASSED${NC}"
        echo ""
        PASSED_SUITES=$((PASSED_SUITES + 1))
        return 0
    else
        echo ""
        echo -e "${RED}✗ $suite_name FAILED${NC}"
        echo ""
        FAILED_SUITES=$((FAILED_SUITES + 1))
        return 1
    fi
}

skip_test_suite() {
    local suite_name="$1"
    
    TOTAL_SUITES=$((TOTAL_SUITES + 1))
    SKIPPED_SUITES=$((SKIPPED_SUITES + 1))
    
    echo "═══════════════════════════════════════════════════════"
    echo -e "${YELLOW}Skipping: $suite_name${NC}"
    echo "═══════════════════════════════════════════════════════"
    echo ""
}

# =============================================================================
# Pre-Test Setup
# =============================================================================

echo "Checking backend server..."

# Function to clean database
clean_database() {
    echo -e "${YELLOW}Cleaning database...${NC}"
    pkill -9 node 2>/dev/null || true
    sleep 1
    cd "$BACKEND_DIR"
    rm -f storyflow.db
    rm -f stories/*.gz 2>/dev/null || true
    echo -e "${GREEN}✓ Database cleaned${NC}"
}

# Function to start backend
start_backend() {
    echo -e "${YELLOW}Starting backend...${NC}"
    cd "$BACKEND_DIR"
    node server.js > /tmp/storyflow-test-backend.log 2>&1 &
    BACKEND_PID=$!
    
    echo "Backend started (PID: $BACKEND_PID)"
    echo "Waiting for backend to initialize..."
    
    # Wait for backend to be ready
    for i in {1..15}; do
        if curl -s "http://localhost:3000/api/health" > /dev/null 2>&1; then
            echo -e "${GREEN}✓ Backend ready${NC}"
            return 0
        fi
        sleep 1
    done
    
    echo -e "${RED}✗ Backend failed to start${NC}"
    echo "Check logs at: /tmp/storyflow-test-backend.log"
    return 1
}

# Check if backend is running
# Check if backend is running
if ! curl -s "http://localhost:3000/api/health" > /dev/null 2>&1; then
    echo -e "${YELLOW}Backend not running. Starting fresh...${NC}"
    clean_database
    start_backend || exit 1
    CLEANUP_BACKEND=true
else
    echo -e "${GREEN}✓ Backend already running${NC}"
    echo -e "${YELLOW}⚠ Warning: Tests will clean and restart backend for consistency${NC}"
    clean_database
    start_backend || exit 1
    CLEANUP_BACKEND=true
fi

echo ""

# =============================================================================
# Run Test Suites
# =============================================================================

# E2E Tests
if [ "$RUN_E2E" = true ]; then
    run_test_suite "E2E Comprehensive Tests" "tests/e2e/test-e2e-comprehensive.sh"
    
    # Clean and restart for next suite
    echo ""
    echo -e "${YELLOW}Cleaning database for next test suite...${NC}"
    clean_database
    start_backend || exit 1
else
    skip_test_suite "E2E Comprehensive Tests"
fi

# Integration Tests
if [ "$RUN_INTEGRATION" = true ]; then
    echo -e "${YELLOW}Note: Integration tests require manual setup. Skipping for now.${NC}"
    skip_test_suite "Integration Tests"
    # Uncomment when integration tests are ready:
    # run_test_suite "Advanced Integration Tests" "tests/integration/test-advanced-integration.js"
else
    skip_test_suite "Integration Tests"
fi

# Stress Tests
if [ "$RUN_STRESS" = true ]; then
    run_test_suite "Stress Test - Branching Focus" "tests/stress/test-e2e-stress.sh"
else
    skip_test_suite "Stress Test - Branching Focus"
fi

# =============================================================================
# Cleanup
# =============================================================================

if [ "$CLEANUP_BACKEND" = true ]; then
    echo ""
    echo "Cleaning up..."
    kill $BACKEND_PID 2>/dev/null || true
    echo "✓ Backend stopped"
fi

# =============================================================================
# Results Summary
# =============================================================================

echo ""
echo "═══════════════════════════════════════════════════════"
echo "  Test Suite Results"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "Total Test Suites: $TOTAL_SUITES"
echo -e "${GREEN}Passed: $PASSED_SUITES${NC}"
echo -e "${RED}Failed: $FAILED_SUITES${NC}"
echo -e "${YELLOW}Skipped: $SKIPPED_SUITES${NC}"
echo ""

if [ $FAILED_SUITES -eq 0 ]; then
    echo -e "${GREEN}🎉 All test suites passed!${NC}"
    exit 0
else
    echo -e "${RED}❌ Some test suites failed.${NC}"
    exit 1
fi
