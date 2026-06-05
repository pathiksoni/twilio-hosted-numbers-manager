# Contributing to Twilio Hosted Numbers Workflow

Thank you for your interest in contributing! This guide will help you get started.

## 🔐 Security First

**Before you begin**, please read [SECURITY.md](SECURITY.md) to understand how to handle sensitive data.

### Never Commit
- Credentials (Account SIDs, Auth Tokens, API Keys)
- `.env` files
- Personal data or PII
- Service-specific URLs with identifiable information

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Twilio CLI
- Twilio Account
- Git

### Setup Development Environment

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/hosted-numbers-workflow.git
   cd hosted-numbers-workflow
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure credentials**
   ```bash
   cp .env.example .env
   # Edit .env with your Twilio credentials
   ```

4. **Initialize Sync Service**
   ```bash
   node scripts/init-sync.js
   ```

5. **Start local development**
   ```bash
   npm start
   # Functions available at http://localhost:3000
   ```

## 📝 Code Style

### JavaScript

- Use ES6+ features
- Use `const` and `let`, avoid `var`
- Use arrow functions where appropriate
- Use template literals for string interpolation
- Follow existing code formatting

### Naming Conventions

- **Files**: `kebab-case.js`
- **Functions**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Classes**: `PascalCase`

### Comments

- Use JSDoc for function documentation
- Explain "why", not "what"
- Keep comments up-to-date

Example:
```javascript
/**
 * Validate Basic Auth credentials
 * 
 * @param {string} authHeader - Authorization header value
 * @param {object} context - Twilio Runtime context
 * @returns {object} Validation result with valid flag
 */
function validateBasicAuth(authHeader, context) {
  // Implementation
}
```

## 🧪 Testing

### Manual Testing

Test your changes locally:

```bash
# Test API endpoints
curl -u "ACCOUNT_SID:AUTH_TOKEN" http://localhost:3000/get-metrics

# Test webhook simulation
curl -X POST http://localhost:3000/webhook-status-callback \
  -H "Content-Type: application/json" \
  -d @test-webhook-payload.json
```

### Before Submitting

- [ ] Test all modified endpoints
- [ ] Verify authentication works
- [ ] Check for console errors
- [ ] Validate webhook processing
- [ ] Test error scenarios

## 📚 Documentation

### Update Documentation When You

- Add new features
- Change API behavior
- Modify configuration options
- Add new environment variables
- Change authentication requirements

### Documentation Files

- `README.md` - Overview and quick start
- `AUTH_SETUP.md` - Authentication details
- `DESIGN.md` - Architecture decisions
- `CHANGELOG.md` - Version history
- `SECURITY.md` - Security guidelines

## 🔀 Pull Request Process

### 1. Create a Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

### 2. Make Changes

- Write clean, documented code
- Follow existing patterns
- Keep changes focused

### 3. Test Locally

```bash
# Run all tests
npm test

# Deploy to personal Twilio environment
twilio serverless:deploy
```

### 4. Update Documentation

- Update relevant `.md` files
- Add entries to `CHANGELOG.md`
- Update API examples if needed

### 5. Security Check

**Run before committing:**

```bash
# Check for sensitive data
git diff --cached | grep -E "(AC|IS|ZS|SK)[a-f0-9]{32}"

# Verify .gitignore is working
git status | grep -E "\.env|\.claude"
```

### 6. Commit Changes

```bash
git add .
git commit -m "feat: add feature description"
# or
git commit -m "fix: bug description"
```

**Commit Message Format:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes
- `refactor:` - Code refactoring
- `test:` - Test additions/changes
- `chore:` - Maintenance tasks

### 7. Push and Create PR

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub with:
- Clear description of changes
- Reference any related issues
- Screenshots (if UI changes)
- Testing steps

## 🐛 Bug Reports

### Before Reporting

1. Check existing issues
2. Test on latest version
3. Gather error logs

### Include in Report

- **Description**: Clear description of the bug
- **Steps to Reproduce**: Exact steps to trigger the bug
- **Expected Behavior**: What should happen
- **Actual Behavior**: What actually happens
- **Environment**: 
  - Node.js version
  - Twilio CLI version
  - OS
- **Logs**: Relevant error messages (scrub credentials!)
- **Screenshots**: If applicable

## ✨ Feature Requests

### Propose New Features

1. Check existing feature requests
2. Open a GitHub Discussion
3. Describe:
   - Use case
   - Proposed solution
   - Alternatives considered
   - Impact on existing features

## 🔒 Security Issues

**Do not open public issues for security vulnerabilities.**

See [SECURITY.md](SECURITY.md) for how to report security issues privately.

## 📋 Code Review Checklist

Reviewers will check:

- [ ] Code follows project style
- [ ] No hardcoded credentials
- [ ] Documentation updated
- [ ] Tests pass
- [ ] No security issues
- [ ] Changelog updated
- [ ] Commit messages clear
- [ ] No unnecessary files
- [ ] `.gitignore` updated if needed

## 🎯 Priority Areas

Current focus areas for contributions:

1. **Testing**: Add automated tests
2. **Documentation**: Improve guides and examples
3. **Error Handling**: Better error messages
4. **Performance**: Optimize Sync operations
5. **Features**: See CHANGELOG.md roadmap

## 💬 Questions?

- Open a GitHub Discussion
- Check existing documentation
- Review closed issues

## 📜 License

By contributing, you agree that your contributions will be licensed under the MIT License.

## 🙏 Thank You!

Every contribution helps make this project better for everyone. We appreciate your time and effort!

---

**Happy Contributing! 🚀**
