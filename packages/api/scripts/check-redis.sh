#!/bin/bash
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🔍 Checking Redis container status...${NC}"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
  echo -e "${RED}❌ Docker is not running. Please start Docker and try again.${NC}"
  exit 1
fi

# Check if my-billings-redis container exists
if ! docker ps -a --format '{{.Names}}' | grep -q '^my-billings-redis$'; then
  echo -e "${YELLOW}⚠️  Redis container 'my-billings-redis' not found.${NC}"
  echo -e "${YELLOW}📦 Starting Redis with docker-compose...${NC}"

  # Go to project root (2 levels up from packages/api)
  cd "$(dirname "$0")/../../.."

  # Check if docker-compose.yml exists
  if [ ! -f "docker-compose.yml" ]; then
    echo -e "${RED}❌ docker-compose.yml not found in project root${NC}"
    exit 1
  fi

  # Start Redis container
  docker-compose up -d redis

  # Wait for Redis to be ready
  echo -e "${YELLOW}⏳ Waiting for Redis to be ready...${NC}"
  sleep 2

  # Check if container is running
  if ! docker ps --format '{{.Names}}' | grep -q '^my-billings-redis$'; then
    echo -e "${RED}❌ Failed to start Redis container${NC}"
    echo -e "${YELLOW}💡 Try running: docker-compose logs redis${NC}"
    exit 1
  fi

  echo -e "${GREEN}✅ Redis container started successfully${NC}"
else
  # Container exists, check if it's running
  if ! docker ps --format '{{.Names}}' | grep -q '^my-billings-redis$'; then
    echo -e "${YELLOW}⚠️  Redis container exists but is not running${NC}"
    echo -e "${YELLOW}🔄 Starting Redis container...${NC}"
    docker start my-billings-redis
    sleep 2
    echo -e "${GREEN}✅ Redis container started${NC}"
  else
    echo -e "${GREEN}✅ Redis container is already running${NC}"
  fi
fi

# Verify Redis is responsive
echo -e "${YELLOW}🔍 Checking Redis connectivity...${NC}"
if docker exec my-billings-redis redis-cli -a changeme456 ping > /dev/null 2>&1; then
  echo -e "${GREEN}✅ Redis is responsive${NC}"
else
  echo -e "${RED}❌ Redis is not responding${NC}"
  echo -e "${YELLOW}💡 Check logs: docker logs my-billings-redis${NC}"
  exit 1
fi

# Check eviction policy
EVICTION_POLICY=$(docker exec my-billings-redis redis-cli -a changeme456 CONFIG GET maxmemory-policy 2>/dev/null | tail -n 1)
if [ "$EVICTION_POLICY" != "noeviction" ]; then
  echo -e "${YELLOW}⚠️  WARNING: Redis eviction policy is '$EVICTION_POLICY' (should be 'noeviction')${NC}"
  echo -e "${YELLOW}💡 This may cause job data loss. Check docker-compose.yml configuration.${NC}"
else
  echo -e "${GREEN}✅ Redis eviction policy is correct (noeviction)${NC}"
fi

echo -e "${GREEN}🎉 Redis is ready for development!${NC}"
