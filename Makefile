.PHONY: help setup dev build start stop logs clean lint test

help:
	@echo "SQA Assessment Tool - Available Commands"
	@echo ""
	@echo "Setup & Installation:"
	@echo "  make setup              Install dependencies and configure environment"
	@echo "  make setup-docker       Setup database with Docker"
	@echo ""
	@echo "Development:"
	@echo "  make dev                Run development server with hot-reload"
	@echo "  make lint               Run ESLint code quality checks"
	@echo "  make build              Build TypeScript to JavaScript"
	@echo ""
	@echo "Testing:"
	@echo "  make test               Run test suite"
	@echo "  make test-watch         Run tests in watch mode"
	@echo ""
	@echo "Docker Operations:"
	@echo "  make docker-up          Start all services (Docker Compose)"
	@echo "  make docker-down        Stop all services"
	@echo "  make docker-logs        View service logs"
	@echo "  make docker-rebuild     Rebuild Docker images"
	@echo ""
	@echo "Production:"
	@echo "  make build              Build for production"
	@echo "  make start              Start production server"
	@echo ""
	@echo "Utilities:"
	@echo "  make clean              Remove node_modules, dist, and build artifacts"
	@echo "  make help               Display this help message"
	@echo "  make env                Setup .env file from template"

setup:
	@echo "📦 Installing dependencies..."
	cd sqa-assessment/backend && npm install
	@echo "✅ Dependencies installed"
	@echo ""
	@echo "📝 Setting up environment..."
	cd sqa-assessment/backend && cp .env.example .env
	@echo "✅ Created .env file - configure database credentials"

setup-db:
	@echo "🗄️  Setting up database..."
	psql -U postgres -f init.sql
	@echo "✅ Database setup complete"

dev:
	@echo "🚀 Starting development server..."
	cd sqa-assessment/backend && npm run dev

build:
	@echo "🔨 Building TypeScript..."
	cd sqa-assessment/backend && npm run build
	@echo "✅ Build complete"

start:
	@echo "▶️  Starting production server..."
	cd sqa-assessment/backend && npm start

lint:
	@echo "🔍 Running linter..."
	cd sqa-assessment/backend && npm run lint

test:
	@echo "✅ Running tests..."
	cd sqa-assessment/backend && npm test

test-watch:
	@echo "👁️  Running tests in watch mode..."
	cd sqa-assessment/backend && npm run test:watch

docker-up:
	@echo "🐳 Starting Docker services..."
	docker-compose up -d
	@echo "✅ Services started"
	@echo "📍 Backend: http://localhost:5000"
	@echo "📍 Database: localhost:5432"

docker-down:
	@echo "🛑 Stopping Docker services..."
	docker-compose down

docker-logs:
	@echo "📋 Showing service logs..."
	docker-compose logs -f

docker-rebuild:
	@echo "🔨 Rebuilding Docker images..."
	docker-compose build --no-cache
	docker-compose up -d
	@echo "✅ Rebuild complete"

env:
	@echo "📝 Creating .env file..."
	cp sqa-assessment/backend/.env.example sqa-assessment/backend/.env
	@echo "✅ Created .env file"

clean:
	@echo "🧹 Cleaning up..."
	rm -rf sqa-assessment/backend/node_modules
	rm -rf sqa-assessment/backend/dist
	rm -rf sqa-assessment/backend/coverage
	rm -f sqa-assessment/backend/.env
	@echo "✅ Cleanup complete"

health:
	@echo "🏥 Checking API health..."
	@curl -s http://localhost:5000/api/health | jq .

stats:
	@echo "📊 Fetching assessment statistics..."
	@curl -s http://localhost:5000/api/analytics/summary | jq .

qa-list:
	@echo "👥 Fetching QA engineers..."
	@curl -s http://localhost:5000/api/qa | jq .

.DEFAULT_GOAL := help
