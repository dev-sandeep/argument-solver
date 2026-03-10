import React, { createContext, useCallback, useContext, useState } from 'react';

type SetFloatingInput = (value: string, placeholder?: string) => void;
type ClearFloatingInput = () => void;

const KeyboardFloatingContext = createContext<{
  value: string;
  placeholder: string;
  setFloatingInput: SetFloatingInput;
  clearFloatingInput: ClearFloatingInput;
} | null>(null);

export function KeyboardFloatingProvider({ children }: { children: React.ReactNode }) {
  const [value, setValue] = useState('');
  const [placeholder, setPlaceholder] = useState('');

  const setFloatingInput = useCallback((v: string, p = '') => {
    setValue(v);
    setPlaceholder(p);
  }, []);

  const clearFloatingInput = useCallback(() => {
    setValue('');
    setPlaceholder('');
  }, []);

  return (
    <KeyboardFloatingContext.Provider
      value={{
        value,
        placeholder,
        setFloatingInput,
        clearFloatingInput,
      }}
    >
      {children}
    </KeyboardFloatingContext.Provider>
  );
}

export function useKeyboardFloating() {
  const ctx = useContext(KeyboardFloatingContext);
  if (!ctx) {
    return {
      value: '',
      placeholder: '',
      setFloatingInput: (_v: string, _p?: string) => {},
      clearFloatingInput: () => {},
    };
  }
  return ctx;
}
