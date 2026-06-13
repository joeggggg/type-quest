import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'lg' | 'xl';
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  // Styles mapping to design tokens
  const baseStyle = 'inline-flex items-center justify-center font-bold transition-all duration-150 focus:outline-none focus:ring-4 focus:ring-[#FF6B4A]/50 active:scale-95 disabled:opacity-50 disabled:pointer-events-none disabled:transform-none select-none';
  
  const sizeStyles = {
    md: 'px-5 py-2.5 text-base rounded-[16px] min-h-[48px]',
    lg: 'px-7 py-3.5 text-lg rounded-[20px] min-h-[56px]',
    xl: 'px-9 py-4.5 text-xl rounded-[28px] min-h-[64px] tracking-wide',
  };

  const variantStyles = {
    primary: 'bg-[#FF6B4A] hover:bg-[#E05333] text-white shadow-[0_4px_14px_rgba(255,107,74,0.35)]',
    secondary: 'bg-[#4AC3FF] hover:bg-[#2FB6F2] text-white shadow-[0_4px_14px_rgba(74,195,255,0.35)]',
    danger: 'bg-[#FF8FB1] hover:bg-[#F2779C] text-white shadow-[0_4px_14px_rgba(255,143,177,0.35)]',
    ghost: 'bg-transparent border-2 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/50',
  };

  return (
    <button
      className={`${baseStyle} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="mr-2 inline-flex items-center">{icon}</span>}
      {children}
    </button>
  );
};
