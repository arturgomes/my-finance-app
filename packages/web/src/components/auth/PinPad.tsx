import { Delete } from 'lucide-react';

type PinPadProps = {
  onDigit: (digit: string) => void;
  onDelete: () => void;
  disabled?: boolean;
  showBiometry?: boolean;
  onBiometry?: () => void;
};

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'delete'];

export function PinPad({
  onDigit,
  onDelete,
  disabled = false,
  showBiometry = false,
  onBiometry,
}: PinPadProps) {
  const handleClick = (value: string) => {
    if (disabled) {
      return;
    }

    if (value === 'delete') {
      onDelete();
    } else if (value === '') {
      // Empty cell (for biometry or spacing)
      if (showBiometry && onBiometry) {
        onBiometry();
      }
    } else {
      onDigit(value);
    }
  };

  return (
    <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
      {DIGITS.map((digit, index) => {
        if (digit === '') {
          return (
            <button
              key={index}
              type="button"
              onClick={() => handleClick(digit)}
              disabled={disabled || !showBiometry}
              className={`
                h-16 rounded-lg font-semibold text-xl
                transition-all duration-150
                ${
                  showBiometry
                    ? 'bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700'
                    : 'bg-transparent cursor-default'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50
              `}
              aria-label="Biometric authentication"
            >
              {showBiometry && '👆'}
            </button>
          );
        }

        if (digit === 'delete') {
          return (
            <button
              key={index}
              type="button"
              onClick={() => handleClick(digit)}
              disabled={disabled}
              className={`
                h-16 rounded-lg font-semibold text-xl
                bg-gray-200 text-gray-700
                transition-all duration-150
                hover:bg-gray-300 active:bg-gray-400
                ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50
                flex items-center justify-center
              `}
              aria-label="Delete"
            >
              <Delete className="w-6 h-6" />
            </button>
          );
        }

        return (
          <button
            key={index}
            type="button"
            onClick={() => handleClick(digit)}
            disabled={disabled}
            className={`
              h-16 rounded-lg font-semibold text-xl
              bg-white border-2 border-gray-300 text-gray-900
              transition-all duration-150
              hover:bg-gray-50 hover:border-gray-400
              active:bg-gray-100
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50
            `}
            aria-label={`Digit ${digit}`}
          >
            {digit}
          </button>
        );
      })}
    </div>
  );
}
