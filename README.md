# FarmLokal Backend API

A high-performance hyperlocal marketplace backend for connecting households with local farmers and producers.

## Features

- **OAuth2 Authentication** with token caching and auto-refresh
- **External API Integration** with retry logic and circuit breaker pattern
- **High-Performance Product Listing** with pagination, filtering, and search
- **Redis Caching** with intelligent invalidation
- **Rate Limiting** for API protection
- **Request Deduplication** to prevent concurrent duplicate requests
- **Comprehensive Error Handling** and logging
- **Docker Support** for easy deploymentnpm run build

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Database**: MySQL 8.0
- **Cache**: Redis 7.0
- **API Framework**: Express.js

## Prerequisites

- Node.js 18+
- MySQL 8.0+
- Redis 7.0+
- Docker & Docker Compose (optional)

## Installation

### Local Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd farm-local