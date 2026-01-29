# Example Auth Service

This is an example repository used for testing n8n MCP server workflows with Cursor.

## Purpose

This repository contains a simple authentication service with intentional issues and areas for improvement. It's designed to test:

1. **GitHub Issue Tracker** - Create issues about bugs and improvements
2. **PR Creator** - Create pull requests with fixes and enhancements

## Features

- User registration
- User login with JWT tokens
- Token verification
- Basic Express.js API
- Rate limiting for authentication endpoints (5 requests per 15 minutes)

## Known Issues (For Testing)

This codebase has several intentional issues that can be used to test the MCP workflows:

1. **Token Expiration**: Fixed 1-hour expiry, no refresh token support
2. **Security**: JWT secret uses default value, should be in environment variables
3. **Email Validation**: Basic email validation, could be improved
4. **Error Handling**: Generic error messages, could be more specific
5. **Data Storage**: In-memory storage, not persistent

## Setup

```bash
npm install
npm run dev
```

## API Endpoints

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/verify` - Verify JWT token
- `GET /health` - Health check

## Testing MCP Workflows

### Creating Issues

Use the `get_github_issue` workflow to fetch issue details and comments for context-aware development.

### Creating PRs

Use the `create_github_pr` workflow to create pull requests with AI-generated descriptions.