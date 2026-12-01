import { Button, Modal, Tooltip, type ModalProps } from './base.js';
import type { ReactNode } from 'react';

export const ConfirmDialog = ({ open, onOpenChange, title, children, confirm = `Delete`, cancel = `Cancel`, tone = `danger`, onConfirm }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode; confirm?: string; cancel?: string; tone?: `success` | `warning` | `danger`; onConfirm: () => void }) => {
	const confirmed = () => {
		onOpenChange(false);
		onConfirm();
	};
	const actions = (
		<>
			<Button variant="secondary" onClick={() => onOpenChange(false)}>{cancel}</Button>
			<Button tone={tone} onClick={confirmed}>{confirm}</Button>
		</>
	);
	return <Modal open={open} onOpenChange={onOpenChange} title={title} actions={actions}>{children}</Modal>;
};

/** A Modal at the side of the screen */
export const Drawer = ({ side = `right`, ...rest }: ModalProps) => <Modal {...rest} side={side} />;

/** More about a link or button, which can hold links of its own. Nothing should only be in here, as it's hard to reach by touch. Only phrasing content fits, as it's inside a span */
export const HoverCard = ({ card, children }: { card: ReactNode; children: ReactNode }) => <Tooltip card={card}>{() => children}</Tooltip>;
