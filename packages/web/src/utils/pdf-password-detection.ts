import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
}

export type PasswordCheckResult = {
  isPasswordProtected: boolean;
  error?: string;
};

/**
 * Checks if a PDF file is password-protected without fully loading it
 * @param file - The PDF file to check
 * @returns Promise with password protection status
 */
export async function checkIfPdfIsPasswordProtected(file: File): Promise<PasswordCheckResult> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const typedArray = new Uint8Array(arrayBuffer);

    // Attempt to load the PDF
    const loadingTask = pdfjsLib.getDocument({
      data: typedArray,
      password: '', // Try with empty password first
    });

    return new Promise((resolve) => {
      // Handle password requirement
      loadingTask.onPassword = (updatePassword, reason) => {
        // PDF.js calls this when password is needed
        // reason === 1 (NEED_PASSWORD) means password required
        // reason === 2 (INCORRECT_PASSWORD) means wrong password provided
        if (reason === pdfjsLib.PasswordResponses.NEED_PASSWORD) {
          resolve({ isPasswordProtected: true });
          loadingTask.destroy();
          return;
        }
      };

      // If we can load it without password, it's not protected
      loadingTask.promise
        .then((pdf) => {
          pdf.destroy();
          resolve({ isPasswordProtected: false });
        })
        .catch((error) => {
          // If error is not password-related, it might be corrupted
          if (error.name === 'PasswordException') {
            resolve({ isPasswordProtected: true });
          } else {
            resolve({
              isPasswordProtected: false,
              error: `Failed to check PDF: ${error.message}`,
            });
          }
        });
    });
  } catch (error) {
    return {
      isPasswordProtected: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Validates if a password is correct for a PDF file
 * @param file - The PDF file
 * @param password - The password to test
 * @returns Promise with validation result
 */
export async function validatePdfPassword(
  file: File,
  password: string
): Promise<{ isValid: boolean; error?: string }> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const typedArray = new Uint8Array(arrayBuffer);

    const loadingTask = pdfjsLib.getDocument({
      data: typedArray,
      password,
    });

    return new Promise((resolve) => {
      loadingTask.onPassword = (updatePassword, reason) => {
        if (reason === pdfjsLib.PasswordResponses.INCORRECT_PASSWORD) {
          resolve({ isValid: false, error: 'Incorrect password' });
          loadingTask.destroy();
          return;
        }
      };

      loadingTask.promise
        .then((pdf) => {
          pdf.destroy();
          resolve({ isValid: true });
        })
        .catch((error) => {
          resolve({
            isValid: false,
            error: error.message || 'Failed to validate password',
          });
        });
    });
  } catch (error) {
    return {
      isValid: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}
