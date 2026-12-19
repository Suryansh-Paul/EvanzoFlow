import PageHeaderImage from './PageHeaderImage';

export default function PageHeader({ eyebrow, title, description, actions, photo }) {
  return (
    <header className="mb-14 flex items-start justify-between gap-6 lg:mb-20">
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
        <h1 className="display text-[40px] text-fg sm:text-[48px]">{title}</h1>
        {description && <p className="mt-6 max-w-xl text-[15.5px] leading-7 text-fg-2">{description}</p>}
        {photo && actions && <div className="mt-6 flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {photo ? <PageHeaderImage src={photo} /> : actions && <div className="flex shrink-0 flex-wrap items-center gap-2 self-end">{actions}</div>}
    </header>
  );
}
