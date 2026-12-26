"use client";

import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type inputType = "text" | "textarea";

interface VariableInputProps {
  options?: string[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  type?: inputType;
}

// Start of the "{{" still being typed at the end of the text, or -1.
function getOpenExpressionIndex(text: string): number {
  const index = text.lastIndexOf("{{");
  return index >= 0 && !text.includes("}}", index) ? index : -1;
}

export default function VariableInput({
  type = "text",
  options = [],
  value = "",
  onChange,
  placeholder,
  className,
}: VariableInputProps) {
  const [inputValue, setInputValue] = useState(value);
  const [cursor, setCursor] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const newValue = e.target.value;
    const newCursor = e.target.selectionStart ?? newValue.length;
    setInputValue(newValue);
    setCursor(newCursor);
    onChange?.(newValue);
    setShowDropdown(getOpenExpressionIndex(newValue.slice(0, newCursor)) >= 0);
  };

  // Only the text before the cursor counts, so expressions can be added in the
  // middle of a value.
  const textBeforeCursor = String(inputValue).slice(0, cursor);
  const expressionIndex = getOpenExpressionIndex(textBeforeCursor);
  // Spaces are ignored, so "{{ $credential." matches "{{$credential.KEY}}".
  const filterText =
    expressionIndex >= 0
      ? textBeforeCursor.slice(expressionIndex + 2).trim().toLowerCase()
      : "";
  const filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(filterText)
  );
  const isTypingCredential = filterText.startsWith("$credential");

  const handleOptionSelect = (option: string) => {
    if (expressionIndex < 0) return;
    // Replace only the expression being typed and keep the text around it.
    const textBefore = textBeforeCursor.slice(0, expressionIndex) + option;
    const newValue = textBefore + String(inputValue).slice(cursor);
    setInputValue(newValue);
    setCursor(textBefore.length);
    onChange?.(newValue);
    setShowDropdown(false);

    requestAnimationFrame(() => {
      const field = inputRef.current ?? textareaRef.current;
      field?.focus();
      field?.setSelectionRange(textBefore.length, textBefore.length);
    });
  };

  return (
    <div ref={containerRef} className="relative">
      {showDropdown && (filteredOptions.length > 0 || isTypingCredential) && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-md shadow-lg z-10 max-h-40 overflow-y-auto">
          {filteredOptions.length === 0 && (
            <p className="px-4 py-2 text-sm text-muted-foreground">
              No credentials found. Create one on the Credentials page and check
              the remote configuration.
            </p>
          )}
          {filteredOptions.map((option, index) => (
            <Button
              key={index}
              type="button"
              variant="ghost"
              className="w-full justify-start text-left"
              onClick={() => handleOptionSelect(option)}
            >
              {option}
            </Button>
          ))}
        </div>
      )}
      {type === "textarea" ? (
        <Textarea
          ref={textareaRef}
          rows={5}
          value={inputValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          className={className}
        />
      ) : (
        <Input
          type="text"
          ref={inputRef}
          value={inputValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          className={className}
        />
      )}
    </div>
  );
}
