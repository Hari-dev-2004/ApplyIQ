# AIS Backend - Automated Interview System

Production-ready FastAPI backend with PostgreSQL (Supabase), RAG pipeline using LangChain, and comprehensive security features.

## Features

- ✅ **FastAPI** - Modern, fast web framework
- ✅ **PostgreSQL** - Supabase database with async support
- ✅ **JWT Authentication** - Secure token-based auth
- ✅ **RAG Pipeline** - LangChain + ChromaDB for AI resume generation
- ✅ **Security** - Password hashing, CORS, rate limiting, security headers
- ✅ **Async/Await** - Full async support for scalability
- ✅ **Type Safety** - Pydantic models for validation
- ✅ **Production Ready** - Logging, error handling, health checks

## Tech Stack

- **Framework**: FastAPI 0.109+
- **Database**: PostgreSQL (Supabase) with SQLAlchemy 2.0
- **Authentication**: JWT with python-jose
- **AI/ML**: LangChain, Google Gemini, ChromaDB
- **Vector Store**: ChromaDB with sentence-transformers
- **Security**: bcrypt, CORS, security headers

## Setup

### 1. Install Dependencies

```bash
cd server
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Required variables:
- `SECRET_KEY` - Generate with: `openssl rand -hex 32`
- `DATABASE_URL` - Your Supabase PostgreSQL URL
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_KEY` - Your Supabase anon key
- `GOOGLE_API_KEY` - Google Gemini API key

### 3. Database Migration

```bash
# Create tables
python -m app.main
```

### 4. Run Server

```bash
# Development
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Production
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## API Documentation

Once running, visit:
- Swagger UI: http://localhost:8000/api/docs
- ReDoc: http://localhost:8000/api/redoc
- Health Check: http://localhost:8000/health

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token

### Users
- `GET /api/v1/users/me` - Get current user profile
- `PUT /api/v1/users/me` - Update user profile

### Resumes
- `POST /api/v1/resumes/` - Create resume
- `GET /api/v1/resumes/` - List user resumes
- `GET /api/v1/resumes/{id}` - Get specific resume
- `PUT /api/v1/resumes/{id}` - Update resume
- `DELETE /api/v1/resumes/{id}` - Delete resume

### Applications
- `POST /api/v1/applications/` - Create application
- `GET /api/v1/applications/` - List applications
- `PUT /api/v1/applications/{id}` - Update application

### RAG Pipeline
- `POST /api/v1/rag/generate-resume` - Generate AI resume
- `POST /api/v1/rag/analyze-match` - Analyze job match
- `POST /api/v1/rag/generate-questions` - Generate interview questions

## Security Features

### Implemented
- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Password strength validation
- ✅ CORS configuration
- ✅ Security headers (XSS, CSRF, etc.)
- ✅ SQL injection protection (SQLAlchemy ORM)
- ✅ Input validation (Pydantic)
- ✅ Rate limiting ready
- ✅ HTTPS ready (TLS/SSL)

### Best Practices
- Environment variables for secrets
- Async database connections
- Connection pooling
- Error handling
- Logging with loguru
- Type hints throughout

## Scalability

### Horizontal Scaling
- Stateless API design
- JWT tokens (no session storage)
- Async/await for concurrency
- Connection pooling

### Vertical Scaling
- Async SQLAlchemy
- Efficient queries
- Vector store caching
- Redis ready for caching

### Production Deployment

#### Docker
```bash
# Build
docker build -t ais-backend .

# Run
docker run -p 8000:8000 --env-file .env ais-backend
```

#### Systemd Service
```bash
sudo cp ais-backend.service /etc/systemd/system/
sudo systemctl enable ais-backend
sudo systemctl start ais-backend
```

## Testing

```bash
pytest tests/ -v
```

## Monitoring

- Health endpoint: `/health`
- Process time header: `X-Process-Time`
- Structured logging with loguru

## License

Copyright © 2024 Aceable AI. All rights reserved.
