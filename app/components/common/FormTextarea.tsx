'use client';

import React from 'react';

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  name: string;
  error?: string;
  required?: boolean;
}

export const FormTextarea: React.FC<FormTextareaProps> = ({
  label,
  name,
  error,
  required,
  ...props
}) => {
  return (
    <div>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <textarea
        id={name}
        name={name}
        className={`
          block w-full rounded-lg shadow-sm sm:text-base p-3 transition
          ${error
            ? 'border-2 border-red-500 focus:border-red-500 focus:ring-red-500'
            : 'border border-gray-300 focus:border-indigo-500 focus:ring-indigo-500'
          }
        `}
        aria-invalid={!!error}
        rows={4}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};