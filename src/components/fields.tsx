import { useEffect, useId, useState, type ReactNode } from 'react';
import type { Issue } from '../domain/validation';

function formatInput(value: number): string {
  return Number.isFinite(value) ? String(value) : '';
}

function roundForDisplay(value: number): number {
  return Math.round(value * 10000) / 10000;
}

interface NumericFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
  hint?: string;
  error?: string;
  invalid?: boolean;
  placeholder?: string;
  compact?: boolean;
  hideLabel?: boolean;
  id?: string;
}

export function NumericField({
  label,
  value,
  onChange,
  unit,
  hint,
  error,
  invalid,
  placeholder,
  compact,
  hideLabel,
  id,
}: NumericFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [text, setText] = useState(() => formatInput(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(formatInput(value));
  }, [value, focused]);

  const isInvalid = Boolean(error) || Boolean(invalid);

  const handleChange = (raw: string) => {
    setText(raw);
    const cleaned = raw.replace(/,/g, '').trim();
    if (cleaned === '' || cleaned === '-' || cleaned === '.' || cleaned === '-.') {
      onChange(Number.NaN);
      return;
    }
    const parsed = Number(cleaned);
    onChange(Number.isFinite(parsed) ? parsed : Number.NaN);
  };

  return (
    <div className={`field${compact ? ' field-compact' : ''}${error ? ' has-error' : ''}`}>
      {!hideLabel && <label htmlFor={inputId}>{label}</label>}
      <div className={`input-group${isInvalid ? ' invalid' : ''}`}>
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={text}
          placeholder={placeholder}
          onChange={(event) => handleChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-invalid={isInvalid || undefined}
          aria-label={hideLabel ? label : undefined}
        />
        {unit && <span className="unit">{unit}</span>}
      </div>
      {hint && <p className="hint">{hint}</p>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface PercentFieldProps extends Omit<NumericFieldProps, 'value' | 'onChange' | 'unit'> {
  value: number;
  onChange: (value: number) => void;
}

export function PercentField({ value, onChange, ...rest }: PercentFieldProps) {
  const display = Number.isFinite(value) ? roundForDisplay(value * 100) : Number.NaN;
  return (
    <NumericField
      {...rest}
      value={display}
      unit="%"
      onChange={(next) => onChange(Number.isFinite(next) ? next / 100 : Number.NaN)}
    />
  );
}

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  id?: string;
  maxLength?: number;
}

export function TextField({ label, value, onChange, placeholder, hint, error, id, maxLength }: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={inputId}>{label}</label>
      <div className={`input-group${error ? ' invalid' : ''}`}>
        <input
          id={inputId}
          type="text"
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
        />
      </div>
      {hint && <p className="hint">{hint}</p>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  id?: string;
}

export function SelectField({ label, value, options, onChange, hint, error, id }: SelectFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={inputId}>{label}</label>
      <div className={`input-group select-group${error ? ' invalid' : ''}`}>
        <select
          id={inputId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      {hint && <p className="hint">{hint}</p>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function SectionHeader({
  step,
  title,
  description,
  aside,
}: {
  step: string;
  title: string;
  description?: string;
  aside?: ReactNode;
}) {
  return (
    <header className="section-head">
      <span className="step" aria-hidden="true">
        {step}
      </span>
      <div className="section-head-text">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {aside && <div className="section-head-aside">{aside}</div>}
    </header>
  );
}

export function IssueList({ issues, variant }: { issues: Issue[]; variant: 'error' | 'warning' }) {
  if (issues.length === 0) return null;
  return (
    <ul className={`issue-list issue-list-${variant}`}>
      {issues.map((issue) => (
        <li key={`${issue.path}-${issue.message}`}>{issue.message}</li>
      ))}
    </ul>
  );
}

export function WarningList({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;
  return (
    <ul className="issue-list issue-list-warning">
      {messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  );
}
