import { useId, useRef, type ReactNode } from 'react';
import { Button } from './base.js';

type Link = { href: string; label: string };

/** The last one is the current page */
export const Breadcrumbs = ({ label = `Breadcrumbs`, items }: { label?: string; items: Link[] }) => (
	<nav className="tk-breadcrumbs" aria-label={label}>
		<ol>{items.map((item, index) => <li key={item.href}><a href={item.href} aria-current={index === items.length - 1 ? `page` : undefined}>{item.label}</a></li>)}</ol>
	</nav>
);

/** A popover list of links and buttons, so the browser does Escape, pressing outside and focus */
export const Menu = ({ label, items }: { label: string; items: { label: string; href?: string; onClick?: () => void }[] }) => {
	const id = useId();
	const ref = useRef<HTMLUListElement>(null);
	const press = (onClick?: () => void) => {
		ref.current?.hidePopover();
		onClick?.();
	};
	return (
		<>
			<Button variant="secondary" popoverTarget={id}>{label}</Button>
			<ul ref={ref} id={id} className="tk-menu" popover="auto">
				{items.map((item) => (
					<li key={item.label}>
						{item.href === undefined
							? <button type="button" onClick={() => press(item.onClick)}>{item.label}</button>
							: <a href={item.href}>{item.label}</a>}
					</li>
				))}
			</ul>
		</>
	);
};

export const SiteFooter = ({ label = `Footer`, links = [], children }: { label?: string; links?: Link[]; children?: ReactNode }) => (
	<footer className="tk-site_footer">
		{links.length > 0 && <nav aria-label={label}><ul>{links.map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul></nav>}
		{children}
	</footer>
);

/** `current` is the current page's href. The links are a popover behind a Menu button when there isn't room for them */
export const SiteHeader = ({ name, href = `/`, label = `Main`, links, current, children }: { name: string; href?: string; label?: string; links: Link[]; current?: string; children?: ReactNode }) => {
	const id = useId();
	return (
		<header className="tk-site_header">
			<a className="tk-site_header_name" href={href}>{name}</a>
			<Button variant="secondary" popoverTarget={id}>Menu</Button>
			<nav id={id} popover="auto" aria-label={label}>
				<ul>{links.map((link) => <li key={link.href}><a href={link.href} aria-current={link.href === current ? `page` : undefined}>{link.label}</a></li>)}</ul>
			</nav>
			{children}
		</header>
	);
};

/** First on the page. `href` is the id of `<main>` */
export const SkipLink = ({ href = `#main`, label = `Skip to content` }: { href?: string; label?: string }) => <a className="tk-skip" href={href}>{label}</a>;
