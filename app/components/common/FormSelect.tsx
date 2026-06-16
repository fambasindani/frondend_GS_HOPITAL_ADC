'use client';

import React from 'react';
import { FaExclamationTriangle } from 'react-icons/fa';

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  name: string;
  options: { value: string | number; label: string }[];
  error?: string;
  icon?: React.ReactNode;
  required?: boolean;
}

export const FormSelect: React.FC<FormSelectProps> = ({
  label,
  name,
  options,
  error,
  icon,
  required,
  ...props
}) => {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative rounded-md shadow-sm">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            {icon}
          </div>
        )}
        <select
          id={name}
          name={name}
          className={`
            block w-full rounded-lg shadow-sm sm:text-base appearance-none
            ${icon ? 'pl-10' : 'pl-4'} py-3 pr-10
            ${error
              ? 'border-2 border-red-500 focus:border-red-500 focus:ring-red-500'
              : 'border border-gray-300 focus:border-indigo-500 focus:ring-indigo-500'
            }
          `}
          aria-invalid={!!error}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <FaExclamationTriangle className="h-5 w-5 text-red-500" />
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};