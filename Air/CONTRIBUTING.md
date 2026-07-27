# Contributing to Air Pollution Monitoring System

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing.

## Code of Conduct

Be respectful, inclusive, and constructive in all interactions.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/<your-username>/Urben-Pollution-Micro-Systems.git`
3. Create a branch: `git checkout -b feature/your-feature`
4. Make changes and test them
5. Push to your fork: `git push origin feature/your-feature`
6. Create a Pull Request

## Development Setup

### Haskell Development
```bash
cd haskell/src
ghci  # For interactive development
runhaskell Main.hs  # To run the program
```

### Web Development
- Open `web/index.html` in your browser
- Use browser DevTools (F12) for debugging
- Check console for any errors

### Python Utilities
```bash
python -m venv venv
source venv/bin/activate
pip install -r pipeline/requirements.txt
```

## Code Style

### Haskell
- Follow the Haskell style guide
- Use meaningful variable names
- Add type signatures to functions
- Include module documentation

### JavaScript
- Use ES6+ features
- Use meaningful variable names
- Include JSDoc comments for functions
- Keep functions focused and small

### Python
- Follow PEP 8
- Use type hints where possible
- Write docstrings for functions

## Testing

Before submitting a PR:

1. **Haskell:** Ensure no compilation errors/warnings
   ```bash
   cd haskell/src
   runhaskell Main.hs
   ```

2. **Web:** Test in multiple browsers
   - Chrome/Chromium
   - Firefox
   - Safari (if available)

3. **Data:** Verify data files are valid JSON/CSV

## Documentation

- Update README.md if you add features
- Add comments to complex code

## Commit Messages

Write clear, descriptive commit messages:
```
git commit -m "Add feature: describe what you added"
git commit -m "Fix bug: describe the bug and how you fixed it"
git commit -m "Docs: update documentation"
```

## Pull Request Process

1. Ensure all tests pass
2. Update documentation
3. Provide a clear description of changes
4. Reference any related issues
5. Wait for review and feedback

## Issues

When reporting issues:
- Include steps to reproduce
- Describe expected vs actual behavior
- Include error messages or screenshots
- Specify your environment (OS, browser, versions)

## Feature Requests

For feature requests:
- Clearly describe the feature
- Explain the use case
- Provide examples if possible
- Link to related issues

## Questions?

- Check existing issues and discussions
- Read the documentation
- Create a new discussion for questions

Thank you for contributing!
