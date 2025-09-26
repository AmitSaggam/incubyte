# Sweet Shop Management System

A full-stack web application for managing a sweet shop with user authentication, inventory management, and modern UI. Built with Test-Driven Development (TDD) principles.

## 🚀 Features

### Backend (Node.js + TypeScript + Express)
- **Authentication**: JWT-based user registration and login
- **Role-based Access**: User and Admin roles with different permissions
- **Sweets Management**: CRUD operations for sweets inventory
- **Search & Filter**: Search sweets by name, category, and price range
- **Inventory Management**: Purchase and restock functionality
- **Database**: SQLite with Prisma ORM
- **Testing**: Comprehensive test suite with Jest

### Frontend (React + TypeScript + Vite)
- **Modern UI**: Responsive design with Tailwind CSS
- **Authentication**: Login and registration forms
- **Dashboard**: Interactive sweets management interface
- **Search**: Real-time search and filtering
- **Admin Panel**: Full CRUD operations for admins
- **Purchase Flow**: Easy purchase process for users

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: SQLite with Prisma ORM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Testing**: Jest with supertest
- **Validation**: Zod

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **State Management**: React Context API

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Git

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/AmitSaggam/incubyte.git
cd incubyte
```

### 2. Install Backend Dependencies
```bash
npm install
```

### 3. Set Up Database
```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Seed the database with sample data
npm run db:seed
```

### 4. Start Backend Server
```bash
npm run dev
```
The backend will be available at `http://localhost:3000`

### 5. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 6. Start Frontend Development Server
```bash
npm run dev
```
The frontend will be available at `http://localhost:3001`

## 🧪 Running Tests

### Backend Tests
```bash
# Run all tests
npm test

# Run specific test suites
npm test -- tests/auth.test.ts
npm test -- tests/sweets.test.ts
npm test -- tests/inventory.test.ts
```

### Test Coverage
The project includes comprehensive test coverage for:
- Authentication endpoints (register, login)
- Sweets CRUD operations
- Search functionality
- Inventory management (purchase, restock)
- Role-based access control
- Input validation and error handling

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Sweets Endpoints (Protected)
- `GET /api/sweets` - Get all sweets
- `GET /api/sweets/search` - Search sweets with filters
- `POST /api/sweets` - Create new sweet (Admin only)
- `PUT /api/sweets/:id` - Update sweet (Admin only)
- `DELETE /api/sweets/:id` - Delete sweet (Admin only)

### Inventory Endpoints (Protected)
- `POST /api/sweets/:id/purchase` - Purchase sweet
- `POST /api/sweets/:id/restock` - Restock sweet (Admin only)

## 🎯 Usage

### For Regular Users
1. Register or login to your account
2. Browse available sweets
3. Use search and filters to find specific items
4. Purchase sweets (quantity will be updated automatically)

### For Admin Users
1. Login with admin credentials (admin@example.com / admin123)
2. Access all user features plus:
   - Add new sweets to inventory
   - Edit existing sweet details
   - Delete sweets
   - Restock inventory
   - View admin panel

## 🏗️ Project Structure

```
incubyte/
├── src/                    # Backend source code
│   ├── routes/            # API route handlers
│   │   ├── auth.ts        # Authentication routes
│   │   ├── sweets.ts      # Sweets CRUD routes
│   │   └── inventory.ts   # Inventory management routes
│   ├── app.ts             # Express app configuration
│   └── server.ts          # Server entry point
├── tests/                 # Backend test files
│   ├── auth.test.ts       # Authentication tests
│   ├── sweets.test.ts     # Sweets CRUD tests
│   ├── inventory.test.ts  # Inventory tests
│   └── health.test.ts     # Health check tests
├── prisma/                # Database schema and migrations
│   ├── schema.prisma      # Prisma schema
│   ├── seed.ts           # Database seeding
│   └── migrations/        # Database migrations
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── contexts/      # React contexts
│   │   └── main.tsx       # Frontend entry point
│   ├── public/            # Static assets
│   └── index.html         # HTML template
├── package.json           # Backend dependencies
└── README.md             # This file
```

## 🔧 Development

### Backend Development
```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Frontend Development
```bash
cd frontend

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🗄️ Database Schema

### User Model
- `id`: Primary key
- `email`: Unique email address
- `password`: Hashed password
- `role`: USER or ADMIN
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

### Sweet Model
- `id`: Primary key
- `name`: Sweet name
- `category`: Sweet category
- `price`: Price (Decimal)
- `quantity`: Available quantity
- `ownerId`: Optional owner reference
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## 🚀 Deployment

### Backend Deployment
1. Build the application: `npm run build`
2. Set environment variables (JWT_SECRET, DATABASE_URL)
3. Run database migrations: `npm run db:migrate`
4. Start the server: `npm start`

### Frontend Deployment
1. Build the frontend: `cd frontend && npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure API proxy to point to your backend

## 📸 Screenshots

### Login Page
![Login Page](screenshots/login.png)
*Clean and modern login interface with form validation*

### Dashboard
![Dashboard](screenshots/dashboard.png)
*Main dashboard showing sweets inventory with search and filter options*

### Admin Panel
![Admin Panel](screenshots/admin.png)
*Admin interface for managing sweets with full CRUD operations*

### Purchase Flow
![Purchase](screenshots/purchase.png)
*Simple purchase process with quantity validation*

## 🤖 My AI Usage

### AI Tools Used
- **GitHub Copilot**: Used extensively for code generation, autocompletion, and boilerplate code
- **ChatGPT**: Used for architectural decisions, debugging complex issues, and code review
- **Cursor AI**: Used for real-time code suggestions and refactoring

### How AI Was Used

#### 1. Code Generation and Boilerplate
- **GitHub Copilot** was used to generate initial Express route handlers, React components, and TypeScript interfaces
- Generated Prisma schema models and database relationships
- Created test cases and mock data structures

#### 2. Architecture and Design Decisions
- **ChatGPT** was consulted for:
  - Choosing the tech stack (Node.js + React + SQLite)
  - Designing the API structure and RESTful endpoints
  - Planning the authentication flow with JWT
  - Database schema design and relationships

#### 3. Debugging and Problem Solving
- **Cursor AI** helped debug:
  - Prisma schema validation errors
  - TypeScript compilation issues
  - Jest test configuration problems
  - React component state management issues

#### 4. Code Quality and Best Practices
- **GitHub Copilot** suggested:
  - Proper error handling patterns
  - TypeScript type definitions
  - React hooks usage
  - Express middleware implementation

#### 5. Testing Strategy
- **ChatGPT** provided guidance on:
  - TDD approach and test structure
  - Jest configuration and setup
  - Mock data creation
  - Test isolation strategies

### AI Impact on Workflow

#### Positive Impacts
1. **Faster Development**: AI tools significantly accelerated the development process, especially for boilerplate code
2. **Code Quality**: AI suggestions helped maintain consistent coding patterns and best practices
3. **Learning**: AI explanations helped understand complex concepts and implementation details
4. **Debugging**: AI assistance made debugging more efficient and educational

#### Challenges and Limitations
1. **Context Understanding**: Sometimes AI suggestions didn't fully understand the project context
2. **Over-reliance**: Had to be careful not to blindly accept AI suggestions without understanding
3. **Customization**: AI-generated code often needed significant customization for specific requirements

#### Responsible AI Usage
- All AI-generated code was thoroughly reviewed and tested
- Manual verification of AI suggestions was performed before implementation
- AI was used as a tool to enhance productivity, not replace critical thinking
- Proper attribution was given in commit messages as required

### Reflection
AI tools were instrumental in this project, particularly for rapid prototyping and code generation. However, the most valuable aspect was using AI as a learning and problem-solving partner rather than just a code generator. The combination of different AI tools provided a comprehensive development experience that balanced speed with quality.

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -m 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📞 Support

For support or questions, please open an issue in the GitHub repository.

---

**Built with ❤️ using Test-Driven Development and modern web technologies**
