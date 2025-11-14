# PDF Password Handling Guide

This guide explains how to handle password-protected PDFs in the parser.

## Overview

PDF files can be password-protected for security. Our parser supports both:
1. **Programmatic password provision** - Pass password directly in code
2. **Interactive password prompts** - Ask user for password when needed

## Basic Usage

### Option 1: Direct Password

If you know the password ahead of time:

```typescript
import { PdfjsNativeStrategy } from './strategies/pdfjs-native.strategy.js';

const strategy = new PdfjsNativeStrategy({
  password: 'mypassword123'
});

const result = await strategy.extract(pdfBuffer);
```

### Option 2: Password Callback

For interactive scenarios (e.g., web upload with user prompt):

```typescript
const strategy = new PdfjsNativeStrategy({
  onPasswordNeeded: async (attempt) => {
    // Limit attempts
    if (attempt > 3) {
      return null; // Give up
    }

    // Prompt user (implementation depends on your UI)
    const password = await promptUserForPassword();
    return password;
  }
});
```

### Option 3: Fallback Passwords

Try primary password, then fall back to alternatives:

```typescript
const strategy = new PdfjsNativeStrategy({
  password: 'primary-password',
  onPasswordNeeded: async (attempt) => {
    const fallbacks = [
      'backup-password-1',
      'backup-password-2',
      'last-resort'
    ];

    return fallbacks[attempt - 1] || null;
  }
});
```

## API Integration

### Backend (Fastify)

```typescript
// routes/pdf-parser.routes.ts
app.post('/api/parse-pdf', async (request, reply) => {
  const { file, password } = request.body;

  const strategy = new PdfjsNativeStrategy({
    password: password || undefined
  });

  try {
    const result = await strategy.extract(file.buffer);
    return { success: true, data: result };
  } catch (error) {
    if (error.message.includes('password')) {
      return reply.status(401).send({
        error: 'PASSWORD_REQUIRED',
        message: 'This PDF requires a password'
      });
    }
    throw error;
  }
});
```

### Frontend (React/Next.js)

```typescript
// components/PdfUploader.tsx
const [passwordRequired, setPasswordRequired] = useState(false);
const [password, setPassword] = useState('');

const handleUpload = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  if (password) {
    formData.append('password', password);
  }

  const response = await fetch('/api/parse-pdf', {
    method: 'POST',
    body: formData
  });

  if (response.status === 401) {
    const { error } = await response.json();
    if (error === 'PASSWORD_REQUIRED') {
      setPasswordRequired(true);
      // Show password input dialog
      return;
    }
  }

  // Process result...
};
```

## Password Removal Alternative

If you want to permanently remove passwords from PDFs, use command-line tools:

### Using `qpdf` (Recommended)

```bash
# Install qpdf
brew install qpdf  # macOS
apt-get install qpdf  # Linux

# Remove password
qpdf --decrypt --password=YOURPASSWORD input.pdf output.pdf
```

### Using `pdftk`

```bash
# Install pdftk
brew install pdftk-java  # macOS

# Remove password
pdftk input.pdf input_pw YOURPASSWORD output output.pdf
```

### Using `ghostscript`

```bash
gs -q -dNOPAUSE -dBATCH -sDEVICE=pdfwrite \
   -sPDFPassword=YOURPASSWORD \
   -sOutputFile=output.pdf input.pdf
```

## Security Considerations

### DO:
- ✅ Clear passwords from memory after use
- ✅ Use HTTPS for password transmission
- ✅ Limit password attempts (3-5 maximum)
- ✅ Log failed authentication attempts
- ✅ Validate password strength if allowing user-set passwords

### DON'T:
- ❌ Store passwords in plain text
- ❌ Log passwords in application logs
- ❌ Send passwords in URL parameters
- ❌ Allow unlimited password attempts (DoS risk)
- ❌ Cache decrypted PDFs with sensitive data

## Error Handling

```typescript
try {
  const result = await strategy.extract(pdfBuffer);
} catch (error) {
  if (error.message.includes('PDF requires password')) {
    // Handle password requirement
    console.log('Password needed, attempt:', error.message);
  } else if (error.message.includes('Invalid PDF structure')) {
    // Corrupted or invalid PDF
  } else {
    // Other errors
  }
}
```

## Testing

```bash
# Test with non-password PDF
npm run test:pdf -- ./samples/regular.pdf

# Test with password PDF
npm run test:pdf -- ./samples/protected.pdf --password mypass123
```

## Common Issues

### Issue: "PDF requires password" even after providing password

**Cause**: Wrong password or PDF has owner password vs user password

**Solution**:
- Verify password is correct
- Try removing spaces/special characters
- Use owner password if available
- Use `qpdf` to inspect PDF security settings

### Issue: Password callback not being invoked

**Cause**: Password already provided in constructor or PDF not protected

**Solution**:
- Check if `password` option is set in constructor
- Verify PDF actually requires password

## References

- [PDF.js Password API](https://mozilla.github.io/pdf.js/api/)
- [PDF Security Spec](https://www.adobe.com/devnet-docs/acrobatetk/tools/DigSig/Acrobat_DigitalSignatures_in_PDF.pdf)
- [qpdf Documentation](https://qpdf.readthedocs.io/)
