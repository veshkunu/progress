import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Labelled input with error text. Password type gets a show/hide toggle.
 * Works with react-hook-form via forwarded ref + spread props.
 */
const FormField = forwardRef(function FormField({ label, error, type = 'text', ...props }, ref) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (show ? 'text' : 'password') : type;

  return (
    <div>
      {label && <label className="label">{label}</label>}
      <div className="relative">
        <input
          ref={ref}
          type={inputType}
          className={`input ${error ? 'border-danger focus:border-danger focus:ring-danger/30' : ''} ${
            isPassword ? 'pr-11' : ''
          }`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            tabIndex={-1}
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
});

export default FormField;
