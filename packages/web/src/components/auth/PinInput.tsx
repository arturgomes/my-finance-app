import { useEffect, useRef, useState } from 'react';

type PinInputProps = {
  length: number;
  value: string;
  onChange: (pin: string) => void;
  onComplete?: (pin: string) => void;
  disabled?: boolean;
  error?: boolean;
  autoFocus?: boolean;
};

export function PinInput({
  length,
  value,
  onChange,
  onComplete,
  disabled = false,
  error = false,
  autoFocus = false,
}: PinInputProps) {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    if (value.length === length && onComplete) {
      onComplete(value);
    }
  }, [value, length, onComplete]);

  const handleChange = (index: number, digit: string) => {
    if (disabled) {
      return;
    }

    // Only allow digits
    if (digit && !/^\d$/.test(digit)) {
      return;
    }

    const newPin = value.split('');
    newPin[index] = digit;
    const updatedPin = newPin.join('').slice(0, length);

    onChange(updatedPin);

    // Move to next input
    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
      setFocusedIndex(index + 1);
    }
  };

  const handleBackspace = (index: number) => {
    if (!value[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      setFocusedIndex(index - 1);
      return;
    }

    const newPin = value.split('');
    newPin[index] = '';
    onChange(newPin.join(''));
  };

  const moveToPrevious = (index: number) => {
    if (index > 0) {
      inputRefs.current[index - 1]?.focus();
      setFocusedIndex(index - 1);
    }
  };

  const moveToNext = (index: number) => {
    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
      setFocusedIndex(index + 1);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) {
      return;
    }

    if (e.key === 'Backspace') {
      handleBackspace(index);
    } else if (e.key === 'ArrowLeft') {
      moveToPrevious(index);
    } else if (e.key === 'ArrowRight') {
      moveToNext(index);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    if (disabled) {
      return;
    }

    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    const digits = pastedData.replace(/\D/g, '').slice(0, length);

    onChange(digits);

    // Focus last filled input or last input
    const nextIndex = Math.min(digits.length, length - 1);
    inputRefs.current[nextIndex]?.focus();
    setFocusedIndex(nextIndex);
  };

  return (
    <div className="flex gap-2 justify-center">
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="password"
          inputMode="numeric"
          maxLength={1}
          value={value[index] || ''}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={() => setFocusedIndex(index)}
          disabled={disabled}
          className={`
            w-12 h-14 text-center text-2xl font-bold
            border-2 rounded-lg
            transition-all duration-200
            ${
              error
                ? 'border-red-500 bg-red-50'
                : focusedIndex === index
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 bg-white'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-gray-400'}
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50
          `}
          aria-label={`PIN digit ${index + 1}`}
        />
      ))}
    </div>
  );
}
