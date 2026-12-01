import { useEffect, useId, useRef, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { errorText, nextIndex, pageNumbers } from '@amykapernick/utils';

const classes = (...names: (string | undefined)[]) => names.filter(Boolean).join(` `);

/** command/commandfor are native invokers: `show-modal` opens a Modal by id with no JavaScript */
/** `busy` is still focusable, but pressing it does nothing */
type ButtonCommon = { busy?: boolean; command?: string; commandfor?: string; variant?: `primary` | `secondary` | `text`; tone?: `success` | `warning` | `danger` };
type ButtonProps = ButtonCommon & (
	| ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
	| ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
);

export const Spinner = ({ label = `Loading` }: { label?: string }) => <span className="tk-spinner"><span className="sr-only">{label}</span></span>;

export const Button = ({ variant = `primary`, tone, busy = false, ...rest }: ButtonProps) => {
	const shared = { 'data-variant': variant, 'data-tone': tone, 'className': classes(`tk-button`, rest.className) };
	return rest.href !== undefined
		// eslint-disable-next-line jsx-a11y-x/anchor-has-content -- content comes in as children
		? <a {...rest} {...shared} />
		: (
			<button type="button" {...rest} {...shared} {...busy && { 'aria-disabled': true, 'onClick': (event: MouseEvent) => event.preventDefault() }}>
				{busy && <Spinner />}
				{rest.children}
			</button>
		);
};

export const Card = ({ tag: Tag = `div`, variant = `raised`, className, ...rest }: HTMLAttributes<HTMLElement> & { tag?: `div` | `li` | `section` | `article`; variant?: `raised` | `plain` | `primary` }) =>
	<Tag {...rest} className={classes(`tk-card`, className)} data-variant={variant} />;

type Control = { 'id': string; 'aria-describedby'?: string; 'aria-invalid'?: true };

/** Label, help and error for any control: `<Field label="Name">{(control) => <input {...control} />}</Field>` */
export const Field = ({ id: ownId, label, help, error, children }: { id?: string; label: string; help?: string; error?: string | null; children: (control: Control) => ReactNode }) => {
	const uid = useId();
	const id = ownId ?? uid;
	const describedBy = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(` `) || undefined;
	return (
		<div className="tk-field">
			<label htmlFor={id}>{label}</label>
			{children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
			{help && <span className="tk-field_help" id={`${id}-help`}>{help}</span>}
			{error && <span className="tk-field_error" id={`${id}-error`}>{error}</span>}
		</div>
	);
};

/** `side` makes it a drawer */
export type ModalProps = { id?: string; side?: `left` | `right`; open?: boolean; onOpenChange?: (open: boolean) => void; title: string; children: ReactNode; actions?: ReactNode };

/**
 * A native modal <dialog>. The browser does the focus trap, Escape, backdrop click (closedby) and
 * returning focus. Pass open and onOpenChange, or leave them out and open it with
 * `<Button command="show-modal" commandfor={id}>`.
 */
export const Modal = ({ id: ownId, side, open, onOpenChange, title, children, actions }: ModalProps) => {
	const generated = useId();
	const id = ownId ?? generated;
	const ref = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = ref.current;
		if (!dialog || open === undefined) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	return (
		<dialog
			ref={ref}
			id={id}
			className="tk-modal"
			data-side={side}
			closedby="any"
			aria-labelledby={`${id}-title`}
			onToggle={() => {
				// Opened by a command button rather than `open`
				if (ref.current?.open && open === false) onOpenChange?.(true);
			}}
			onCancel={(event) => {
				// Escape or the backdrop. `close` comes later, too late if something reopens it straight
				// away. A file input's own cancel event bubbles up to here, so check it's the dialog's
				if (event.target === ref.current) onOpenChange?.(false);
			}}
			onClose={() => {
				// Ignore a late `close` once it's open again, or when the parent already closed it
				if (open && !ref.current?.open) onOpenChange?.(false);
			}}
		>
			<header className="tk-modal_head">
				<h2 id={`${id}-title`}>{title}</h2>
				<Button variant="secondary" command="close" commandfor={id} onClick={() => onOpenChange?.(false)}>Close</Button>
			</header>
			{children}
			{actions && <footer className="tk-modal_actions">{actions}</footer>}
		</dialog>
	);
};

/** `live` is for one that appears after something happens, so screen readers announce it */
export const Notice = ({ tone = `info`, live = false, children }: { tone?: `info` | `success` | `warning` | `error`; live?: boolean; children: ReactNode }) => {
	const Tag = live ? `output` : `div`;
	return <Tag className="tk-notice" data-tone={tone}>{children}</Tag>;
};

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
				// Focusable so a panel with nothing focusable in it can still be reached and scrolled
				// eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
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

/** Shows on hover, focus and long press, stays while the pointer is on it, and Escape hides it. Put the id on a focusable child as aria-describedby */
/* `card` is for HoverCard, instead of a label */
export const Tooltip = ({ label, card, children }: { label?: string; card?: ReactNode; children: (id: string) => ReactNode }) => {
	const id = useId();
	const [open, setOpen] = useState(false);
	const [dismissed, setDismissed] = useState(false);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	useEffect(() => {
		// On the document, as a tooltip shown by hover doesn't have focus
		const onKey = (event: globalThis.KeyboardEvent) => { if (event.key === `Escape`) setDismissed(true); };
		document.addEventListener(`keydown`, onKey);
		return () => {
			document.removeEventListener(`keydown`, onKey);
			clearTimeout(timer.current);
		};
	}, []);
	const end = () => {
		clearTimeout(timer.current);
		setOpen(false);
	};
	return (
		// Only follows what the pointer and focus do
		// eslint-disable-next-line jsx-a11y-x/no-static-element-interactions
		<span
			className="tk-tooltip"
			data-open={open}
			data-dismissed={dismissed}
			onMouseEnter={() => setDismissed(false)}
			onFocus={() => setDismissed(false)}
			onTouchStart={() => { timer.current = setTimeout(() => setOpen(true), 500); }}
			onTouchEnd={end}
			onTouchCancel={end}
		>
			{children(id)}
			{card ? <span className="tk-hover_card">{card}</span> : <span role="tooltip" id={id}>{label}</span>}
		</span>
	);
};

export const Skeleton = ({ rows = 3 }: { rows?: number }) =>
	<div className="tk-skeleton">{Array.from({ length: rows }, (_, i) => <span key={i} />)}</div>;

export const EmptyState = ({ title, level = 2, message, children }: { title: string; level?: 2 | 3 | 4; message?: string; children?: ReactNode }) => {
	const Heading = `h${level}` as const;
	return (
		<div className="tk-empty">
			<Heading>{title}</Heading>
			{message && <p>{message}</p>}
			{children}
		</div>
	);
};

export const PageTitle = ({ title, children }: { title: string; children?: ReactNode }) =>
	<header className="tk-page_title"><h1>{title}</h1>{children}</header>;

/** Give each a different label if a page has more than one */
export const Pagination = ({ label = `Pagination`, page, total, onChange }: { label?: string; page: number; total: number; onChange: (page: number) => void }) => (total <= 1
	? null
	: (
		<nav className="tk-pagination" aria-label={label}>
			<ol>
				<li><Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button></li>
				{pageNumbers(page, total).map((item, index) => (
					<li key={item ?? `gap-${index}`}>
						{item === null
							? `…`
							: <Button variant={item === page ? `primary` : `secondary`} aria-current={item === page ? `page` : undefined} onClick={() => onChange(item)}><span className="sr-only">Page </span>{item}</Button>}
					</li>
				))}
				<li><Button variant="secondary" disabled={page >= total} onClick={() => onChange(page + 1)}>Next</Button></li>
			</ol>
		</nav>
	));

export const ExternalLink = ({ href, children }: { href: string; children: ReactNode }) => (
	<a className="tk-external" href={href} target="_blank" rel="noopener noreferrer external">
		{children}
		<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
		<span className="sr-only"> (opens in a new tab)</span>
	</a>
);

/** Runs an async action with busy and error state. */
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
