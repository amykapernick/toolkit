import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { initials, nextSort, percent, sortRows, type Sort } from '@amykapernick/utils';
import { Button, Card } from './base.js';

/** `decorative` is for when the name is next to it */
export const Avatar = ({ name, src, decorative = false }: { name: string; src?: string; decorative?: boolean }) => (
	<span className="tk-avatar">
		{src
			? <img src={src} alt={decorative ? `` : name} />
			: (
				<>
					<span aria-hidden="true">{initials(name)}</span>
					{!decorative && <span className="sr-only">{name}</span>}
				</>
			)}
	</span>
);

/** Put `<Card tag="li">` or `<LinkCard tag="li">` in it */
export const CardGrid = ({ children }: { children: ReactNode }) => <ul className="tk-card_grid">{children}</ul>;

/** All of it can be pressed, but only the title is the link */
export const LinkCard = ({ href, title, level = 3, tag, current = false, children }: { href: string; title: string; level?: 2 | 3 | 4; tag?: `div` | `li` | `section` | `article`; current?: boolean; children?: ReactNode }) => {
	const Heading = `h${level}` as const;
	return (
		<Card tag={tag} className="tk-link_card">
			<Heading><a href={href} aria-current={current || undefined}>{title}</a></Heading>
			{children}
		</Card>
	);
};

export const CopyButton = ({ text, label = `Copy` }: { text: string; label?: string }) => {
	const [status, setStatus] = useState(``);
	const copy = async () => {
		setStatus(``);
		try {
			await navigator.clipboard.writeText(text);
			setStatus(`Copied`);
		}
		catch { setStatus(`Couldn’t copy. Select the text to copy it instead`); }
	};
	return (
		<>
			<Button variant="secondary" onClick={() => void copy()}>{label}</Button>
			{` `}
			<output>{status}</output>
		</>
	);
};

export const DefinitionList = ({ items, variant = `plain` }: { items: { term: string; value: ReactNode }[]; variant?: `plain` | `stats` }) => (
	<dl className="tk-list" data-variant={variant}>
		{items.map(({ term, value }) => (
			<div key={term}>
				<dt>{term}</dt>
				<dd>{value}</dd>
			</div>
		))}
	</dl>
);

/** Ones with the same `name` open one at a time */
export const Details = ({ summary, name, open, children }: { summary: string; name?: string; open?: boolean; children: ReactNode }) => (
	<details className="tk-details" name={name} open={open}>
		<summary>{summary}</summary>
		{children}
	</details>
);

/** `id` is the field's. Give it errors when a form is submitted, as it takes focus when they change */
export const ErrorSummary = ({ title = `There’s a problem`, level = 2, errors, focus = true }: { title?: string; level?: 2 | 3 | 4; errors: { id: string; message: string }[]; focus?: boolean }) => {
	const id = useId();
	const ref = useRef<HTMLElement>(null);
	const Heading = `h${level}` as const;
	// Text, so a new list of the same errors doesn't take focus again
	const messages = errors.map((error) => `${error.id} ${error.message}`).join(`, `);
	useEffect(() => {
		if (focus && messages) ref.current?.focus();
	}, [focus, messages]);
	if (!errors.length) return null;
	return (
		<section ref={ref} className="tk-notice tk-error_summary" data-tone="error" aria-labelledby={`${id}-title`} tabIndex={-1}>
			<Heading id={`${id}-title`}>{title}</Heading>
			<ul>{errors.map((error) => <li key={error.id}><a href={`#${error.id}`}>{error.message}</a></li>)}</ul>
		</section>
	);
};

/** `text` is instead of a percentage, like "3 of 5" */
export const Progress = ({ label, value, max = 100, text, variant = `bar` }: { label: string; value: number; max?: number; text?: string; variant?: `bar` | `circle` }) => {
	const id = useId();
	const amount = `${percent(value, max)}%`;
	return (
		<div className="tk-progress" data-variant={variant} style={{ '--progress': amount } as object}>
			<label htmlFor={id}>{label}</label>
			<span>{text ?? amount}</span>
			<progress className={variant === `circle` ? `sr-only` : undefined} id={id} value={value} max={max}>{text ?? amount}</progress>
		</div>
	);
};

/** Keep it on the page and change `message`, so screen readers announce it. Stays until it's dismissed, as a timer could be too quick to read (2.2.1). `toast` puts it in the corner */
export const StatusMessage = ({ message, tone = `info`, toast = false, onDismiss }: { message?: string | null; tone?: `info` | `success` | `warning` | `error`; toast?: boolean; onDismiss?: () => void }) => (
	<div className="tk-status" data-tone={message ? tone : undefined} data-toast={toast ? `` : undefined}>
		<output>{message ?? ``}</output>
		{message && onDismiss && <Button variant="text" onClick={onDismiss}>Dismiss</Button>}
	</div>
);

/** `current` is a position, from 0 */
export const Steps = ({ label = `Progress`, steps, current }: { label?: string; steps: string[]; current: number }) => (
	<ol className="tk-steps" aria-label={label}>
		{steps.map((step, index) => (
			<li key={step} data-done={index < current ? `` : undefined} aria-current={index === current ? `step` : undefined}>
				<span>
					{index < current && <span className="sr-only">Done: </span>}
					{step}
				</span>
			</li>
		))}
	</ol>
);

type Row = Record<string, string | number>;
type Column = { key: string; label: string; numeric?: boolean; sortable?: boolean };

/** The first column names the row. `sort` is how it starts */
export const Table = ({ caption, columns, rows, sort: initial = null }: { caption: string; columns: Column[]; rows: Row[]; sort?: Sort | null }) => {
	const [sort, setSort] = useState(initial);
	const numeric = (column: Column) => (column.numeric ? `` : undefined);
	const directionOf = (key: string) => (sort?.key === key ? sort.direction : `none`);
	return (
		// Focusable so it can be scrolled by keyboard
		// eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
		<div className="tk-table" role="group" aria-label={caption} tabIndex={0}>
			<table>
				<caption>{caption}</caption>
				<thead>
					<tr>
						{columns.map((column) => (
							<th key={column.key} scope="col" data-numeric={numeric(column)} aria-sort={column.sortable ? directionOf(column.key) : undefined}>
								{column.sortable
									? (
										<button type="button" onClick={() => setSort(nextSort(column.key, sort))}>
											{column.label}
											<span aria-hidden="true">{{ ascending: `▲`, descending: `▼`, none: `⇅` }[directionOf(column.key)]}</span>
										</button>
									)
									: column.label}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{sortRows(rows, sort).map((row, position) => (
						<tr key={position}>
							{columns.map((column, index) => (index === 0
								? <th key={column.key} scope="row">{row[column.key]}</th>
								: <td key={column.key} data-numeric={numeric(column)}>{row[column.key]}</td>))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

export type TreeItem = { label: string; href?: string; open?: boolean; children?: TreeItem[] };

const treeItem = ({ label, href, open, children }: TreeItem) => {
	if (children) {
		return (
			<details open={open}>
				<summary>{label}</summary>
				<Tree items={children} />
			</details>
		);
	}
	return href === undefined ? <span>{label}</span> : <a href={href}>{label}</a>;
};

/** Nested lists that open and close, with each item in the normal tab order */
export const Tree = ({ items }: { items: TreeItem[] }) => <ul className="tk-tree">{items.map((item) => <li key={item.label}>{treeItem(item)}</li>)}</ul>;
