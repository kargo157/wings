#!/bin/bash

# Test all API endpoints against production
API_URL="https://wings-api.yellanti.in/api"

echo "=========================================="
echo "WINGS UI - API Endpoint Test"
echo "Testing: $API_URL"
echo "=========================================="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test function
test_endpoint() {
    local method=$1
    local endpoint=$2
    local description=$3

    echo -n "Testing $method $endpoint ... "

    response=$(curl -s -w "\n%{http_code}" -X $method "$API_URL$endpoint" 2>&1)
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n-1)

    if [[ $http_code == 200 ]] || [[ $http_code == 201 ]]; then
        echo -e "${GREEN}✅ $http_code${NC} - $description"
    elif [[ $http_code == 500 ]]; then
        echo -e "${RED}❌ $http_code${NC} - SERVER ERROR"
        echo "  Response: $(echo $body | jq -r '.message // .error' 2>/dev/null || echo $body | head -c 100)"
    elif [[ $http_code == 404 ]]; then
        echo -e "${YELLOW}⚠️  $http_code${NC} - NOT FOUND"
    else
        echo -e "${YELLOW}⚠️  $http_code${NC} - $description"
    fi
}

echo "=== CORE ENDPOINTS ==="
test_endpoint GET "/users" "List all users"
test_endpoint GET "/shops" "List all shops"
test_endpoint GET "/vehicles" "List all vehicles"
test_endpoint GET "/poultry-farms" "List all poultry farms"
test_endpoint GET "/hen-types" "List all hen types"

echo ""
echo "=== ORDER ENDPOINTS ==="
test_endpoint GET "/orders" "List all shop orders"
test_endpoint GET "/poultry-orders" "List all poultry orders"

echo ""
echo "=== DELIVERY & LOGISTICS ==="
test_endpoint GET "/deliveries" "List all deliveries"
test_endpoint GET "/delivery-routes" "List all delivery routes"
test_endpoint GET "/delivery-expenses" "List all delivery expenses"

echo ""
echo "=== COLLECTIONS & RATES ==="
test_endpoint GET "/collections" "List all collections"
test_endpoint GET "/rates" "List all rates"

echo ""
echo "=== STATS ==="
test_endpoint GET "/poultry-stats" "Poultry statistics"

echo ""
echo "=========================================="
echo "Test Complete!"
echo "=========================================="
echo ""
echo "Legend:"
echo -e "  ${GREEN}✅ 200/201${NC} = Success"
echo -e "  ${RED}❌ 500${NC} = Server Error (needs fixing)"
echo -e "  ${YELLOW}⚠️   4xx${NC} = Client/Auth Error"
