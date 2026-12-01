import { useEffect, useId, useRef, useState, useSyncExternalStore, type ChangeEvent, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { setTheme } from '@amykapernick/utils';
import { Button, Field, SegmentedToggle } from './base.js';

type Labels = { id?: string; label: string; help?: string; error?: string | null };
type InputProps = Labels & Omit<InputHTMLAttributes<HTMLInputElement>, `id`>;

/** Controlled when there's a `value`, otherwise it keeps its own */
const useValue = <Value,>(value: Value | undefined, initial: Value, onChange?: (value: Value) => void) => {
	const [own, setOwn] = useState(initial);
	const set = (next: Value) => {
		setOwn(next);
		onChange?.(next);
	};
	return [value ?? own, set] as const;
};

const describe = (id: string, help?: string, error?: string | null) => [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(` `) || undefined;

const Messages = ({ id, help, error }: { id: string; help?: string; error?: string | null }) => (
	<>
		{help && <span className="tk-field_help" id={`${id}-help`}>{help}</span>}
		{error && <span className="tk-field_error" id={`${id}-error`}>{error}</span>}
	</>
);

export const Checkbox = ({ id: ownId, label, help, error, className = `tk-check`, ...rest }: InputProps) => {
	const uid = useId();
	const id = ownId ?? uid;
	return (
		<div className={className}>
			<input {...rest} id={id} type="checkbox" aria-describedby={describe(id, help, error)} aria-invalid={error ? true : undefined} />
			<label htmlFor={id}>{label}</label>
			<Messages id={id} help={help} error={error} />
		</div>
	);
};

/** For settings that apply straight away. Use a Checkbox for anything that waits to be saved */
export const Switch = (props: InputProps) => <Checkbox {...props} role="switch" className="tk-check tk-switch" />;

export const RadioGroup = <Value extends string>({ legend, help, error, options, value, defaultValue, name, required, onChange }: { legend: string; help?: string; error?: string | null; options: { value: Value; label: string; help?: string }[]; value?: Value; defaultValue?: Value; name?: string; required?: boolean; onChange?: (value: Value) => void }) => {
	const id = useId();
	const [chosen, choose] = useValue(value, defaultValue, onChange as (value?: Value) => void);
	return (
		<fieldset className="tk-radios" aria-describedby={describe(id, help, error)}>
			<legend>{legend}</legend>
			<Messages id={id} help={help} error={error} />
			{options.map((option) => (
				<div key={option.value} className="tk-check">
					<input type="radio" id={`${id}-${option.value}`} name={name ?? id} value={option.value} required={required} checked={chosen === option.value} onChange={() => choose(option.value)} aria-describedby={describe(`${id}-${option.value}`, option.help)} />
					<label htmlFor={`${id}-${option.value}`}>{option.label}</label>
					<Messages id={`${id}-${option.value}`} help={option.help} />
				</div>
			))}
		</fieldset>
	);
};

/** One choice, or several with `multiple`. `value` is always a list */
export const ChoicePills = ({ legend, options, value, defaultValue = [], multiple = false, name, onChange }: { legend: string; options: { value: string; label: string; count?: number }[]; value?: string[]; defaultValue?: string[]; multiple?: boolean; name?: string; onChange?: (value: string[]) => void }) => {
	const id = useId();
	const [chosen, choose] = useValue(value, defaultValue, onChange);
	const change = (option: string, checked: boolean) => {
		const others = multiple ? chosen.filter((other) => other !== option) : [];
		choose(checked ? [...others, option] : others);
	};
	return (
		<fieldset className="tk-choices">
			<legend>{legend}</legend>
			{options.flatMap((option) => [
				<input key={`${option.value}-input`} className="sr-only" type={multiple ? `checkbox` : `radio`} id={`${id}-${option.value}`} name={name ?? id} value={option.value} checked={chosen.includes(option.value)} onChange={(event) => change(option.value, event.target.checked)} />,
				<label key={`${option.value}-label`} htmlFor={`${id}-${option.value}`}>
					{option.label}
					{option.count !== undefined && <small>{option.count}</small>}
				</label>,
			])}
		</fieldset>
	);
};

/** The browser's own picker. `type` can also be time, month or datetime-local */
export const DateField = ({ id, label, help, error, type = `date`, ...rest }: InputProps & { type?: `date` | `time` | `month` | `week` | `datetime-local` }) =>
	<Field id={id} label={label} help={help} error={error}>{(control) => <input {...rest} {...control} type={type} />}</Field>;

/** Password managers and pasting work, so a PIN doesn't have to be remembered (3.3.8) */
export const PinField = ({ id, label, help, error, autoComplete = `current-password`, ...rest }: InputProps) =>
	<Field id={id} label={label} help={help} error={error}>{(control) => <input {...rest} {...control} type="password" inputMode="numeric" pattern="[0-9]*" autoComplete={autoComplete} />}</Field>;

/** The browser's own suggestions. To search somewhere else, change `options` in `onChange` */
export const Autocomplete = ({ id, label, help, error, options, ...rest }: InputProps & { options: string[] }) => {
	const list = useId();
	return (
		<Field id={id} label={label} help={help} error={error}>
			{(control) => (
				<>
					<input {...rest} {...control} list={list} autoComplete="off" />
					<datalist id={list}>{options.map((option) => <option key={option} value={option} />)}</datalist>
				</>
			)}
		</Field>
	);
};

export const Slider = ({ id, label, help, error, value, defaultValue = 0, min = 0, max = 100, step = 1, unit, name, onChange }: Labels & { value?: number; defaultValue?: number; min?: number; max?: number; step?: number; unit?: string; name?: string; onChange?: (value: number) => void }) => {
	const [amount, setAmount] = useValue(value, defaultValue, onChange);
	const change = (event: ChangeEvent<HTMLInputElement>) => setAmount(Number(event.target.value));
	return (
		<Field id={id} label={label} help={help} error={error}>
			{(control) => (
				<div className="tk-slider">
					<input {...control} type="range" name={name} min={min} max={max} step={step} value={amount} onChange={change} />
					<label className="sr-only" htmlFor={`${control.id}-number`}>{`${label}, as a number${unit ? ` in ${unit}` : ``}`}</label>
					<input id={`${control.id}-number`} type="number" min={min} max={max} step={step} value={amount} onChange={change} />
					{unit && <span aria-hidden="true">{unit}</span>}
				</div>
			)}
		</Field>
	);
};

/** `colours` are token names, like green */
export const ColourSelect = ({ id, label, help, error, colours, value, defaultValue = colours[0], onChange, ...rest }: Labels & Omit<SelectHTMLAttributes<HTMLSelectElement>, `id` | `value` | `defaultValue` | `onChange`> & { colours: string[]; value?: string; defaultValue?: string; onChange?: (value: string) => void }) => {
	const [chosen, choose] = useValue(value, defaultValue, onChange);
	return (
		<Field id={id} label={label} help={help} error={error}>
			{(control) => (
				<span className="tk-colour_select">
					<span aria-hidden="true" style={{ background: `var(--${chosen})` }} />
					<select {...rest} {...control} value={chosen} onChange={(event) => choose(event.target.value)}>{colours.map((colour) => <option key={colour}>{colour}</option>)}</select>
				</span>
			)}
		</Field>
	);
};

export const FileField = ({ id, label, help, error, onChange, ...rest }: InputProps) => {
	const [chosen, setChosen] = useState<{ name: string; url: string | null }[]>([]);
	useEffect(() => () => chosen.forEach(({ url }) => { if (url) URL.revokeObjectURL(url); }), [chosen]);
	const change = (event: ChangeEvent<HTMLInputElement>) => {
		setChosen([...event.target.files ?? []].map((file) => ({ name: file.name, url: file.type.startsWith(`image/`) ? URL.createObjectURL(file) : null })));
		onChange?.(event);
	};
	return (
		<>
			<Field id={id} label={label} help={help} error={error}>{(control) => <input {...rest} {...control} type="file" onChange={change} />}</Field>
			{chosen.length > 0 && (
				<ul className="tk-file_chosen">
					{chosen.map(({ name, url }, index) => (
						<li key={index}>
							{url && <img src={url} alt="" />}
							{name}
						</li>
					))}
				</ul>
			)}
		</>
	);
};

/** Sends the search to `action`, or use `onSearch` and give it the `results`. Ctrl or Cmd and the `shortcut` key moves to it */
export const SearchField = ({ label = `Search`, name = `q`, value, defaultValue = ``, action, shortcut, results, onChange, onSearch }: { label?: string; name?: string; value?: string; defaultValue?: string; action?: string; shortcut?: string; results?: { href: string; label: string; detail?: string }[]; onChange?: (value: string) => void; onSearch?: (value: string) => void }) => {
	const [text, setText] = useValue(value, defaultValue, onChange);
	const ref = useRef<HTMLInputElement>(null);
	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (!shortcut || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== shortcut.toLowerCase()) return;
			event.preventDefault();
			ref.current?.focus();
		};
		window.addEventListener(`keydown`, onKey);
		return () => window.removeEventListener(`keydown`, onKey);
	}, [shortcut]);
	return (
		<search className="tk-search">
			<form
				action={action}
				onSubmit={(event) => {
					if (!onSearch) return;
					event.preventDefault();
					onSearch(text);
				}}
			>
				<Field label={label} help={shortcut ? `Ctrl or Cmd and ${shortcut.toUpperCase()}` : undefined}>
					{(control) => <input {...control} ref={ref} type="search" name={name} value={text} onChange={(event) => setText(event.target.value)} />}
				</Field>
				<Button type="submit">Search</Button>
			</form>
			<output>{results && `${results.length} ${results.length === 1 ? `result` : `results`}`}</output>
			{results && results.length > 0 && (
				<ul>
					{results.map((result) => (
						<li key={result.href}>
							<a href={result.href}>
								{result.label}
								{result.detail && <span>{` ${result.detail}`}</span>}
							</a>
						</li>
					))}
				</ul>
			)}
		</search>
	);
};

const THEMES = [{ value: `device`, label: `Device` }, { value: `light`, label: `Light` }, { value: `dark`, label: `Dark` }] as const;
type Choice = typeof THEMES[number][`value`];

const watchTheme = (changed: () => void) => {
	const observer = new MutationObserver(changed);
	observer.observe(document.documentElement, { attributeFilter: [`data-theme`] });
	return () => observer.disconnect();
};
const currentTheme = (): Choice => {
	const { theme } = document.documentElement.dataset;
	return theme === `light` || theme === `dark` ? theme : `device`;
};

export const ThemeSwitcher = ({ legend = `Theme` }: { legend?: string }) => {
	const value = useSyncExternalStore<Choice>(watchTheme, currentTheme, () => `device`);
	return <SegmentedToggle<Choice> legend={legend} options={[...THEMES]} value={value} onChange={(choice) => setTheme(choice === `device` ? null : choice)} />;
};
