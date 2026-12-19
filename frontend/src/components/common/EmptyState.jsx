export default function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-lg border border-dashed border-line-3 px-6 py-14 text-center ${className}`}>
      {Icon && (
        <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-full border border-line-3 bg-surface-3 text-fg-2">
          <Icon size={18} />
        </span>
      )}
      <h3 className="text-base font-medium text-fg">{title}</h3>
      {description && <p className="mt-3 max-w-sm text-sm leading-7 text-fg-2">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
