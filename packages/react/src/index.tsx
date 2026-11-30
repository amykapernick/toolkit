import { useEffect, useId, useRef, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { errorText, nextIndex, pageNumbers } from '@amykapernick/utils';

const classes = (...names: (string | undefined)[]) => names.filter(Boolean).join(` `);

type ButtonCommon = { variant?: `primary` | `secondary` | `text`; tone?: `success` | `warning` | `danger` };
type ButtonProps = ButtonCommon & (
	| ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
	| ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
);

export const Button = ({ variant = `primary`, tone, ...rest }: ButtonProps) => {
	const shared = { 'data-variant': variant, 'data-tone': tone, 'className': classes(`tk-button`, rest.className) };
	return rest.href !== undefined
		// eslint-disable-next-line jsx-a11y/anchor-has-content -- content comes in as children
		? <a {...rest} {...shared} />
		: <button type="button" {...rest} {...shared} />;
};

export const Card = ({ tag: Tag = `div`, variant = `raised`, className, ...rest }: HTMLAttributes<HTMLElement> & { tag?: `div` | `li` | `section` | `article`; variant?: `raised` | `plain` | `primary` }) =>
	<Tag {...rest} className={classes(`tk-card`, className)} data-variant={variant} />;

type Control = { 'id': string; 'aria-describedby'?: string; 'aria-invalid'?: true };

/** Label, help and error for any control: `<Field label="Name">{(control) => <input {...control} />}</Field>` */
export const Field = ({ label, help, error, children }: { label: string; help?: string; error?: string | null; children: (control: Control) => ReactNode }) => {
	const id = useId();
	const describedBy = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(` `) || undefined;
	return (
		<div className="tk-field">
			<label htmlFor={id}>{label}</label>
			{children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
			{help && <span className="tk-field_help" id={`${id}-help`}>{help}</span>}
			{error && <span className="tk-field_error" id={`${id}-error`} role="alert">{error}</span>}
		</div>
	);
};

/** A native modal <dialog>: the browser traps focus, closes on Escape and returns focus */
export const Modal = ({ open, onClose, title, children, actions }: { open: boolean; onClose: () => void; title: string; children: ReactNode; actions?: ReactNode }) => {
	const id = useId();
	const ref = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	return (
		// Escape already closes a modal dialog, so the backdrop click needs no keyboard version
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
		<dialog
			ref={ref}
			className="tk-modal"
			aria-labelledby={`${id}-title`}
			onCancel={(event) => {
				// Escape. `close` comes later, too late if something reopens it straight away. A file
				// input's own cancel event bubbles up to here, so check it's the dialog's
				if (event.target === ref.current) onClose();
			}}
			onClose={() => {
				// Ignore a late `close` once it's open again, or when the parent already closed it
				if (open && !ref.current?.open) onClose();
			}}
			onClick={(event) => {
				if (event.target !== ref.current) return;
				// The dialog's own padding is also a click on it, so check it was really the backdrop
				const box = ref.current.getBoundingClientRect();
				const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
				if (!inside) onClose();
			}}
		>
			<div className="tk-modal_head">
				<h2 id={`${id}-title`}>{title}</h2>
				<Button variant="secondary" onClick={onClose}>Close</Button>
			</div>
			{children}
			{actions && <div className="tk-modal_actions">{actions}</div>}
		</dialog>
	);
};

export const Notice = ({ tone = `info`, children }: { tone?: `info` | `success` | `warning` | `error`; children: ReactNode }) =>
	<div className="tk-notice" data-tone={tone} role={tone === `error` ? `alert` : `status`}>{children}</div>;

/** colour is any token name, e.g. "green" or "navy" */
export const Pill = ({ colour = `primary`, outline = false, children }: { colour?: string; outline?: boolean; children: ReactNode }) =>
	<span className="tk-pill" data-variant={outline ? `outline` : undefined} style={{ '--pill_colour': `var(--${colour})` } as CSSProperties}>{children}</span>;

/** https://www.w3.org/WAI/ARIA/apg/patterns/tabs/ */
export const Tabs = ({ label, tabs, active, onChange, panel }: { label: string; tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void; panel: (id: string) => ReactNode }) => {
	const id = useId();
	const buttons = useRef<(HTMLButtonElement | null)[]>([]);
	const onKeyDown = (event: KeyboardEvent, index: number) => {
		const next = nextIndex(event.key, index, tabs.length);
		if (next === null) return;
		event.preventDefault();
		onChange(tabs[next].id);
		buttons.current[next]?.focus();
	};
	return (
		<>
			<div className="tk-tabs" role="tablist" aria-label={label}>
				{tabs.map((tab, index) => (
					<button
						key={tab.id}
						ref={(element) => { buttons.current[index] = element; }}
						type="button"
						role="tab"
						id={`${id}-tab-${tab.id}`}
						aria-selected={active === tab.id}
						aria-controls={`${id}-panel-${tab.id}`}
						tabIndex={active === tab.id ? 0 : -1}
						onClick={() => onChange(tab.id)}
						onKeyDown={(event) => onKeyDown(event, index)}
					>
						{tab.label}
					</button>
				))}
			</div>
			{tabs.map((tab) => (
				<div key={tab.id} role="tabpanel" id={`${id}-panel-${tab.id}`} aria-labelledby={`${id}-tab-${tab.id}`} tabIndex={0} hidden={active !== tab.id}>
					{active === tab.id && panel(tab.id)}
				</div>
			))}
		</>
	);
};

export const SegmentedToggle = <Value extends string>({ legend, options, value, onChange }: { legend: string; options: { value: Value; label: string }[]; value: Value; onChange: (value: Value) => void }) => {
	const id = useId();
	return (
		<fieldset className="tk-segmented">
			<legend className="sr-only">{legend}</legend>
			<div className="tk-segmented_options">
				{options.flatMap((option) => [
					<input key={`${option.value}-input`} className="sr-only" type="radio" id={`${id}-${option.value}`} name={id} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} />,
					<label key={`${option.value}-label`} htmlFor={`${id}-${option.value}`}>{option.label}</label>,
				])}
			</div>
		</fieldset>
	);
};

/** Shows on hover, focus and long press; Escape hides it. Put the id on a focusable child as aria-describedby */
export const Tooltip = ({ label, children }: { label: string; children: (id: string) => ReactNode }) => {
	const id = useId();
	const [open, setOpen] = useState(false);
	const [dismissed, setDismissed] = useState(false);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	useEffect(() => () => clearTimeout(timer.current), []);
	const end = () => {
		clearTimeout(timer.current);
		setOpen(false);
	};
	return (
		<span
			className="tk-tooltip"
			role="presentation"
			data-open={open}
			data-dismissed={dismissed}
			onKeyDown={(event) => { if (event.key === `Escape`) setDismissed(true); }}
			onMouseLeave={() => setDismissed(false)}
			onBlur={() => setDismissed(false)}
			onTouchStart={() => { timer.current = setTimeout(() => setOpen(true), 500); }}
			onTouchEnd={end}
			onTouchCancel={end}
		>
			{children(id)}
			<span role="tooltip" id={id}>{label}</span>
		</span>
	);
};

export const Skeleton = ({ rows = 3 }: { rows?: number }) =>
	<div className="tk-skeleton" aria-hidden="true">{Array.from({ length: rows }, (_, i) => <span key={i} />)}</div>;

export const EmptyState = ({ title, message, children }: { title: string; message?: string; children?: ReactNode }) => (
	<div className="tk-empty">
		<h2>{title}</h2>
		{message && <p>{message}</p>}
		{children}
	</div>
);

export const PageTitle = ({ title, children }: { title: string; children?: ReactNode }) =>
	<div className="tk-page_title"><h1>{title}</h1>{children}</div>;

export const Pagination = ({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) => (total <= 1
	? null
	: (
		<nav className="tk-pagination" aria-label="Pagination">
			<Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
			{pageNumbers(page, total).map((item, index) => (item === null
				? <span key={`gap-${index}`}>…</span>
				: <Button key={item} variant={item === page ? `primary` : `secondary`} aria-label={`Page ${item}`} aria-current={item === page ? `page` : undefined} onClick={() => onChange(item)}>{item}</Button>))}
			<Button variant="secondary" disabled={page >= total} onClick={() => onChange(page + 1)}>Next</Button>
		</nav>
	));

/** Runs an async action with busy and error state. From scavenger-hunt's kit.tsx */
export const useAction = () => {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const run = async (action: () => Promise<unknown>) => {
		setBusy(true);
		setError(null);
		try {
			await action();
			return true;
		}
		catch (cause) {
			setError(errorText(cause));
			return false;
		}
		finally {
			setBusy(false);
		}
	};
	return { busy, error, run, setError };
};
