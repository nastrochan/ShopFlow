# ShopFlow - Modern E-Commerce Platform

A production-ready e-commerce platform built with **Laravel 11**, **React 18**, **Tailwind CSS**, and **PostgreSQL**.

## Features

- **Authentication**: Laravel Sanctum with token-based API authentication
- **Product Management**: Categories, brands, variants, attributes, images
- **Shopping Cart**: Session & user-based carts with coupon support
- **Checkout**: Multi-step process with shipping/billing addresses
- **Orders**: Full order lifecycle with status tracking
- **Payments**: Stripe integration with webhooks
- **User Dashboard**: Orders, addresses, wishlist, settings
- **Admin Ready**: Role-based permissions with Spatie
- **API Resources**: Consistent JSON API responses
- **Testing**: Pest PHP + Vitest for frontend

## Tech Stack

### Backend
- Laravel 11 (PHP 8.2+)
- PostgreSQL
- Redis (cache, sessions, queues)
- Laravel Sanctum (API auth)
- Spatie Laravel Permission (RBAC)
- Spatie Query Builder (API filtering)
- Stripe PHP SDK
- Intervention Image (image handling)
- Pest PHP (testing)

### Frontend
- React 18 + Vite
- Tailwind CSS
- TanStack Query (React Query)
- React Router v6
- React Hook Form
- Zustand (state management)
- Headless UI
- Heroicons
- Stripe.js

### DevOps
- Docker & Docker Compose
- GitHub Actions CI/CD
- Nginx reverse proxy

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local frontend dev)
- PHP 8.2+ (for local backend dev)
- PostgreSQL 15+
- Redis 7+

### Using Docker (Recommended)

```bash
# Clone and enter project
git clone <repo-url>
cd ecommerce

# Copy environment files
cp backend/.env.example backend/.env
# Edit backend/.env with your values

# Start all services
docker-compose up -d --build

# Run migrations
docker-compose exec backend php artisan migrate --force

# Seed database (optional)
docker-compose exec backend php artisan db:seed --force

# Access the app
# Frontend: http://localhost
# Backend API: http://localhost:8000
```

### Local Development

**Backend:**
```bash
cd backend
composer install
cp .env.example .env
# Configure .env
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan serve
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

### Backend (.env)
```env
APP_NAME="E-Commerce API"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=ecommerce
DB_USERNAME=postgres
DB_PASSWORD=postgres

SESSION_DRIVER=redis
CACHE_STORE=redis
QUEUE_CONNECTION=redis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

STRIPE_KEY=pk_test_xxx
STRIPE_SECRET=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

SANCTUM_STATEFUL_DOMAINS=localhost:5173
SESSION_DOMAIN=localhost
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/user` | Get authenticated user |
| PUT | `/api/user` | Update profile |
| PUT | `/api/user/password` | Change password |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (filterable, paginated) |
| GET | `/api/products/featured` | Featured products |
| GET | `/api/products/{slug}` | Get product details |
| GET | `/api/products/{slug}/related` | Related products |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List categories |
| GET | `/api/categories/{slug}` | Get category with products |

### Cart
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart` | Get cart |
| POST | `/api/cart/add` | Add item |
| PUT | `/api/cart/{itemId}` | Update quantity |
| DELETE | `/api/cart/{itemId}` | Remove item |
| DELETE | `/api/cart` | Clear cart |
| POST | `/api/cart/coupon` | Apply coupon |
| DELETE | `/api/cart/coupon` | Remove coupon |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | List user orders |
| POST | `/api/orders` | Create order |
| GET | `/api/orders/{id}` | Get order details |
| POST | `/api/orders/{id}/cancel` | Cancel order |

### Addresses
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/addresses` | List addresses |
| POST | `/api/addresses` | Create address |
| PUT | `/api/addresses/{id}` | Update address |
| DELETE | `/api/addresses/{id}` | Delete address |

## Product Filtering

The products API supports advanced filtering via query parameters:

```
/api/products?
  category=electronics
  &search=iphone
  &min_price=100
  &max_price=1000
  &on_sale=true
  &featured=true
  &sort_by=price
  &sort_order=asc
  &per_page=24
```

## Project Structure

```
ecommerce/
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/
│   │   │   ├── Requests/
│   │   │   └── Resources/
│   │   ├── Models/
│   │   ├── Services/
│   │   └── Policies/
│   ├── database/
│   │   ├── migrations/
│   │   ├── factories/
│   │   └── seeders/
│   ├── routes/
│   │   ├── api.php
│   │   └── web.php
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── lib/
│   │   └── pages/
│   └── public/
├── docker-compose.yml
└── .github/workflows/
```

## Testing

### Backend
```bash
cd backend
php artisan test              # Run all tests
php artisan test --coverage   # With coverage
php artisan test --filter=OrderTest  # Filter tests
```

### Frontend
```bash
cd frontend
npm test          # Run tests
npm run test:watch  # Watch mode
```

## Deployment

### Production with Docker
```bash
# Build images
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build

# Deploy
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Run migrations
docker-compose exec backend php artisan migrate --force
```

### Environment-specific
- **Staging**: Deploy from `develop` branch
- **Production**: Deploy from `main` branch
- CI/CD handles building, testing, and pushing Docker images to GHCR

## License

MIT License