# reskilling-playwright

A comprehensive Playwright testing project demonstrating end-to-end web automation, API testing, and modern testing practices. This project includes UI tests, API integration tests, and various testing scenarios using the Playwright test framework.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-43853D?style=flat&logo=node.js&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-1.60.0-2EAD33?style=flat&logo=playwright&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue?style=flat)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=flat&logo=github-actions&logoColor=white)

## Tech Stack
| Technology | Version | Purpose |
|------------|---------|---------|
| Playwright | ^1.60.0 | End-to-end testing framework |
| Node.js | 18+ | JavaScript runtime |
| @types/node | ^25.9.1 | TypeScript definitions for Node.js |
| @faker-js/faker | ^10.4.0 | Fake data generation for testing |
| JavaScript | ES6+ | Programming language |
| GitHub Actions | - | Continuous integration/CI |

**Testing Framework:** Playwright with HTML and Line reporters
**Project Type:** CommonJS (CJS) module

## Features
- **UI Automation Testing**: Comprehensive browser-based testing for web applications
- **API Testing**: Integration tests with authentication and order creation workflows
- **Data-Driven Testing**: Test data management and faker.js integration
- **Page Object Model**: Organized test structure with reusable components
- **CI/CD Integration**: Automated testing with GitHub Actions
- **Cross-Browser Support**: Playwright's multi-browser capabilities (Chrome, Firefox, Safari)
- **Advanced Validations**: Form validation, calendar interactions, and booking flows
- **Session Management**: Login flows with token-based authentication
- **Network Interception**: API mocking and request/response manipulation
- **Trace Reporting**: Detailed test execution traces and screenshots

## Prerequisites
- **Node.js**: Version 18 or higher
- **npm**: Node.js package manager (comes with Node.js)
- **Git**: For version control and cloning the repository
- **Modern Web Browser**: Chrome, Firefox, Safari, or Edge for test execution

## Installation
1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd reskilling-playwright
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Playwright browsers**
   ```bash
   npx playwright install
   ```

4. **Verify installation**
   ```bash
   npx playwright --version
   ```

## Usage

### Running Tests

**Run all tests:**
```bash
npx playwright test
```

**Run specific test file:**
```bash
npx playwright test tests/assignment-full-booking-flow-with-event-creation.spec.js
```

**Run tests with UI (headed mode):**
```bash
npx playwright test --headed
```

**View test reports:**
```bash
npx playwright show-report
```

### Available Scripts

- `npm test`: Runs the assignment booking flow test in headed mode
- `npx playwright test`: Runs all tests
- `npx playwright test --ui`: Opens Playwright Test UI for interactive testing

## Configuration

### Playwright Configuration

The project uses `playwright.config.cjs` with the following key settings:

- **Test Directory**: `./tests`
- **Timeout**: 30 seconds (test), 10 seconds (expect)
- **Parallel Execution**: Fully parallel tests
- **Browser**: Chromium (default)
- **Retry Strategy**: 2 retries on CI only
- **Reporting**: HTML and Line reporters
- **Tracing**: On first retry
- **Screenshots**: Only on failure

### Test Data Configuration

Test data is managed in `tests/data/test-data.js`:
- User credentials
- Event booking data
- Mock API configurations

### API Utils Configuration

API utilities in `tests/utils/api-utils.js` handle:
- Authentication token management
- Order creation workflows
- API request/response handling

## Testing

### Test Categories

**UI Automation Tests:**
- Browser and page built-in fixtures
- Form validation and interactions
- Calendar and date picker functionality
- Angular.js application testing

**API Integration Tests:**
- Authentication and token management
- Order creation workflows
- Network request/response interception
- API mocking and stubbing

**Assignment Tests:**
- Full booking flow with event creation
- Refund eligibility validation

### Running Tests

**Run all tests:**
```bash
npx playwright test
```

**Run tests with different modes:**
```bash
# Debug mode
npx playwright test --debug

# UI mode (interactive)
npx playwright test --ui

# Generate code
npx playwright codegen <url>
```

**CI/CD Testing:**
Tests automatically run on GitHub Actions for push and pull requests to main/master branches.

## Project Structure

```
reskilling-playwright/
├── .auth/                          # Authentication state files
│   └── storageState.json          # Browser storage state
├── .coda/                         # AI/automation configuration
│   ├── plans/                     # Execution plans
│   └── skills/                    # Skill definitions
├── .github/                       # GitHub Actions workflows
│   └── workflows/
│       └── playwright.yml         # CI/CD pipeline
├── docs/                          # Documentation files
│   ├── javascript-interview-questions.md
│   ├── official_docs_reference.md
│   └── section-9-assignments/    # Assignment documentation
├── hars/                          # HTTP Archive files
│   └── fruits.har                 # Sample HAR file
├── tests/                         # Test files directory
│   ├── data/                      # Test data management
│   │   └── test-data.js          # Test data and fixtures
│   ├── utils/                     # Utility functions
│   │   └── api-utils.js          # API helper functions
│   ├── 01-browser-and-page-built-in-fixtures.spec.js
│   ├── 02-rahulshettyacademy-ui.spec.js
│   ├── 03-rahulshettyacademy-ui-client-e2e-v1.spec.js
│   ├── 04-rahulshettyacademy-angularpractice.spec.js
│   ├── 05-rahulshettyacademy-calendar.spec.js
│   ├── 06-rahulshettyacademy-codegen.spec.js
│   ├── 07-rahulshettyacademy-more-validations.spec.js
│   ├── 08-api-*.spec.js          # API integration tests
│   ├── 09-*.spec.js              # Session management tests
│   ├── 10-api-*.spec.js          # API mocking tests
│   ├── 11-api-*.spec.js          # Network request tests
│   ├── assignment-*.spec.js      # Assignment tests
│   └── javascript-interview-questions.js
├── package.json                   # Node.js dependencies
├── package-lock.json              # Dependency lock file
├── playwright.config.cjs          # Playwright configuration
└── README.md                      # This file
```

## Contributing

Contributions are welcome! Please feel free to submit a pull request or open an issue for any improvements or bug fixes.

### Development Guidelines

1. Follow existing code style and patterns
2. Write descriptive test names and comments
3. Update documentation for new features
4. Ensure all tests pass before submitting

## License

This project is licensed under the ISC License - see the package.json file for details.