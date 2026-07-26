import React from 'react';
import { Input } from '../ui/input';

interface DateInputProps {
  id?: string;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  onPaste?: (e: React.ClipboardEvent<HTMLInputElement>) => void;
}

export function DateInput({
  id,
  value,
  onChange,
  placeholder = "DD/MM/YYYY",
  className = "",
  onPaste
}: DateInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onChange) {
      onChange(e.target.value);
    }
  };

  return (
    <Input
      id={id}
      type="date"
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      className={className}
      onPaste={onPaste}
    />
  );
}