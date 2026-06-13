import React, { forwardRef, useImperativeHandle, useRef } from 'react';

interface HiddenInputProps {
  value: string;
  onChange: (value: string, prevValue: string) => void;
  disabled?: boolean;
}

export interface HiddenInputRef {
  focus: () => void;
  blur: () => void;
}

export const HiddenInput = forwardRef<HiddenInputRef, HiddenInputProps>(
  ({ value, onChange, disabled = false }, ref) => {
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const prevValueRef = useRef<string>('');

    useImperativeHandle(ref, () => ({
      focus: () => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      },
      blur: () => {
        if (inputRef.current) {
          inputRef.current.blur();
        }
      },
    }));

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      const prevValue = prevValueRef.current;
      prevValueRef.current = newValue;
      onChange(newValue, prevValue);
    };

    // Make sure we keep the internal ref sync'd when external value changes
    React.useEffect(() => {
      prevValueRef.current = value;
    }, [value]);

    return (
      <textarea
        ref={inputRef}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className="absolute w-1 h-1 p-0 m-0 border-0 opacity-0 pointer-events-none overflow-hidden -left-9999"
        style={{
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
        }}
        aria-hidden="true"
        tabIndex={-1}
      />
    );
  }
);

HiddenInput.displayName = 'HiddenInput';
