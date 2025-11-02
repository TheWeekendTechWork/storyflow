#!/usr/bin/env bash

# ==============================================================================
# StoryFlow Integrated Testing Script
# ==============================================================================
# This script runs both backend and frontend tests in a coordinated manner
# Usage: bash test-integrated.sh [--backend-only|--frontend-only|--full]
# ==============================================================================

set -e

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
BACKEND_PORT=3000
FRONTEND_PORT=5173
BACKEND_DIR="./backend"
FRONTEND_DIR="./frontend"
TEST_MODE="${1:---full}"

# Cleanup function
cleanup() {
    echo -e "${YELLOW}Cleaning up...${NC}"
    pkill -f "node server.js" 2>/dev/null || true
    pkill -f "vite" 2>/dev/null || true
    lsof -ti:$BACKEND_PORT,$FRONTEND_PORT | xargs kill -9 2>/dev/null || true
    echo -e "${GREEN}✓ Cleanup complete${NC}"
}

# Trap to ensure cleanup on exit
trap cleanup EXIT INT TERM

# Check if port is available
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1 ; then
        echo -e "${RED}✗ Port $port is already in use${NC}"
        return 1
    fi
    return 0
}

# Wait for service to be ready
wait_for_service() {
    local url=$1
    local name=$2
    local max_attempts=30
    local attempt=0
    
    echo -e "${CYAN}Waiting for $name to be ready...${NC}"
    while [ $attempt -lt $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            echo -e "${GREEN}✓ $name is ready${NC}"
            return 0
        fi
        attempt=$((attempt + 1))
        sleep 1
    done
    
    echo -e "${RED}✗ $name failed to start${NC}"
    return 1
}

# Start backend server
start_backend() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}Starting Backend Server${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    if ! check_port $BACKEND_PORT; then
        echo -e "${YELLOW}Killing existing process on port $BACKEND_PORT...${NC}"
        lsof -ti:$BACKEND_PORT | xargs kill -9 2>/dev/null || true
        sleep 2
    fi
    
    cd $BACKEND_DIR
    
    # Clear database
    echo -e "${CYAN}Clearing database...${NC}"
    bash clear_data.sh --yes > /dev/null 2>&1
    echo -e "${GREEN}✓ Database cleared${NC}"
    
    # Start server
    echo -e "${CYAN}Starting Node server...${NC}"
    node server.js > /tmp/storyflow-backend.log 2>&1 &
    BACKEND_PID=$!
    cd ..
    
    # Wait for backend to be ready
    if wait_for_service "http://localhost:$BACKEND_PORT/api/health" "Backend"; then
        echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID)${NC}"
        return 0
    else
        echo -e "${RED}✗ Backend failed to start. Check /tmp/storyflow-backend.log${NC}"
        tail -20 /tmp/storyflow-backend.log
        return 1
    fi
}

# Start frontend server
start_frontend() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}Starting Frontend Server${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    if ! check_port $FRONTEND_PORT; then
        echo -e "${YELLOW}Killing existing process on port $FRONTEND_PORT...${NC}"
        lsof -ti:$FRONTEND_PORT | xargs kill -9 2>/dev/null || true
        sleep 2
    fi
    
    cd $FRONTEND_DIR
    
    # Start Vite dev server
    echo -e "${CYAN}Starting Vite server...${NC}"
    npm run dev > /tmp/storyflow-frontend.log 2>&1 &
    FRONTEND_PID=$!
    cd ..
    
    # Wait for frontend to be ready
    sleep 5  # Vite needs a bit more time
    if curl -s "http://localhost:$FRONTEND_PORT" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Frontend started (PID: $FRONTEND_PID)${NC}"
        return 0
    else
        echo -e "${RED}✗ Frontend failed to start. Check /tmp/storyflow-frontend.log${NC}"
        tail -20 /tmp/storyflow-frontend.log
        return 1
    fi
}

# Run backend tests
run_backend_tests() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}Running Backend E2E Tests${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    cd $BACKEND_DIR
    bash tests/e2e/test-e2e-comprehensive.sh 2>&1 | tee /tmp/backend-test-results.log
    local exit_code=${PIPESTATUS[0]}
    cd ..
    
    if [ $exit_code -eq 0 ]; then
        echo -e "${GREEN}✓ Backend tests completed successfully${NC}"
    else
        echo -e "${YELLOW}⚠ Backend tests completed with some failures (exit code: $exit_code)${NC}"
    fi
    
    return $exit_code
}

# Run frontend tests
run_frontend_tests() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}Running Frontend E2E Tests${NC}"
    echo -e "${BLUE}========================================${NC}"
    
    cd $FRONTEND_DIR
    
    # Run Playwright tests
    echo -e "${CYAN}Running Playwright tests...${NC}"
    npx playwright test --reporter=list 2>&1 | tee /tmp/frontend-test-results.log
    local exit_code=${PIPESTATUS[0]}
    cd ..
    
    if [ $exit_code -eq 0 ]; then
        echo -e "${GREEN}✓ Frontend tests completed successfully${NC}"
    else
        echo -e "${YELLOW}⚠ Frontend tests completed with some failures (exit code: $exit_code)${NC}"
    fi
    
    return $exit_code
}

# Display test summary
show_summary() {
    local backend_result=$1
    local frontend_result=$2
    
    echo ""
    echo -e "${BLUE}=======================================${NC}"
    echo -e "${BLUE}Test Summary${NC}"
    echo -e "${BLUE}=======================================${NC}"
    
    if [ "$TEST_MODE" != "--frontend-only" ]; then
        if [ $backend_result -eq 0 ]; then
            echo -e "${GREEN}✓ Backend Tests: PASSED${NC}"
        else
            echo -e "${RED}✗ Backend Tests: FAILED${NC}"
        fi
        echo -e "  Log: /tmp/backend-test-results.log"
        echo -e "  Server Log: /tmp/storyflow-backend.log"
    fi
    
    if [ "$TEST_MODE" != "--backend-only" ]; then
        if [ $frontend_result -eq 0 ]; then
            echo -e "${GREEN}✓ Frontend Tests: PASSED${NC}"
        else
            echo -e "${RED}✗ Frontend Tests: FAILED${NC}"
        fi
        echo -e "  Log: /tmp/frontend-test-results.log"
        echo -e "  Server Log: /tmp/storyflow-frontend.log"
    fi
    
    echo -e "${BLUE}=======================================${NC}"
}

# Main execution
main() {
    echo -e "${CYAN}========================================${NC}"
    echo -e "${CYAN}StoryFlow Integrated Testing${NC}"
    echo -e "${CYAN}Mode: $TEST_MODE${NC}"
    echo -e "${CYAN}========================================${NC}"
    echo ""
    
    # Clean up any existing processes
    cleanup
    sleep 2
    
    local backend_result=0
    local frontend_result=0
    
    # Run based on mode
    case $TEST_MODE in
        --backend-only)
            start_backend || exit 1
            run_backend_tests
            backend_result=$?
            ;;
        --frontend-only)
            start_backend || exit 1  # Frontend needs backend for API calls
            start_frontend || exit 1
            run_frontend_tests
            frontend_result=$?
            ;;
        --full|*)
            # Start both services
            start_backend || exit 1
            start_frontend || exit 1
            
            # Run backend tests first
            run_backend_tests
            backend_result=$?
            
            echo ""
            echo -e "${CYAN}Waiting 5 seconds before frontend tests...${NC}"
            sleep 5
            
            # Run frontend tests
            run_frontend_tests
            frontend_result=$?
            ;;
    esac
    
    # Show summary
    show_summary $backend_result $frontend_result
    
    # Keep servers running for manual testing if requested
    if [ "$KEEP_ALIVE" = "1" ]; then
        echo ""
        echo -e "${GREEN}Servers are still running for manual testing${NC}"
        echo -e "${CYAN}Backend: http://localhost:$BACKEND_PORT${NC}"
        echo -e "${CYAN}Frontend: http://localhost:$FRONTEND_PORT${NC}"
        echo -e "${CYAN}Backend API Docs: http://localhost:$BACKEND_PORT/api-docs${NC}"
        echo -e "${YELLOW}Press Ctrl+C to stop servers${NC}"
        wait
    fi
    
    # Return non-zero if any tests failed
    if [ $backend_result -ne 0 ] || [ $frontend_result -ne 0 ]; then
        exit 1
    fi
}

# Show usage
if [ "$1" = "--help" ] || [ "$1" = "-h" ]; then
    echo "Usage: bash test-integrated.sh [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  --backend-only    Run only backend tests"
    echo "  --frontend-only   Run only frontend tests (starts backend for API)"
    echo "  --full            Run both backend and frontend tests (default)"
    echo "  --help, -h        Show this help message"
    echo ""
    echo "Environment Variables:"
    echo "  KEEP_ALIVE=1      Keep servers running after tests complete"
    echo ""
    echo "Examples:"
    echo "  bash test-integrated.sh"
    echo "  bash test-integrated.sh --backend-only"
    echo "  KEEP_ALIVE=1 bash test-integrated.sh --full"
    exit 0
fi

# Run main function
main
