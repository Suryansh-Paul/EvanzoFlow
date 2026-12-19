import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const variants = {
  // Primary CTA: pure white, black text, subtle elevation on hover.
  primary: 'bg-white text-black hover:-translate-y-px hover:bg-white hover:shadow-lift active:translate-y-0',
  // Translucent dark glass.
  secondary: 'glass text-fg hover:bg-white/[0.07] hover:border-white/25',
  ghost: 'text-fg-2 hover:text-fg hover:bg-white/[0.05]',
  danger: 'bg-red-500/10 text-red-300 border border-red-500/25 hover:bg-red-500/15',
  light: 'bg-white text-black hover:-translate-y-px hover:shadow-lift',
};
const sizes = {
  sm: 'h-8 px-3 text-[13px] gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-sm gap-2',
};

const Button = forwardRef(function Button(
  { variant = 'secondary', size = 'md', loading = false, icon: Icon, children, className = '', disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex shrink-0 items-center justify-center rounded-md font-medium transition-[background-color,border-color,transform,box-shadow,color] duration-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 size={15} className="animate-spin" /> : Icon ? <Icon size={15} /> : null}
      {children}
    </button>
  );
});

export default Button;
