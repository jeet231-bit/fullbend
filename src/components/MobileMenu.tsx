import { useRef, type RefObject } from 'react';
import { NavLink } from 'react-router';
import { Sheet, SheetContent, SheetTitle } from './ui/sheet.tsx';

interface Props {
  items: { to: string; label: string }[];
  open: boolean;
  setOpen: (open: boolean) => void;
  button: RefObject<HTMLButtonElement | null>;
}

/** Loaded the first time someone opens the menu. */
export default function MobileMenu({ items, open, setOpen, button }: Props) {
  const leaving = useRef(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        aria-describedby={undefined}
        onCloseAutoFocus={e => {
          // Back to the button, or on to the new page's heading if a link was used.
          e.preventDefault();
          const target = leaving.current ? document.querySelector<HTMLElement>('h1') : button.current;
          target?.focus({ preventScroll: true });
          leaving.current = false;
        }}
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <nav aria-label="Menu">
          <ul>
            {items.map(item => (
              <li key={item.to}>
                <NavLink to={item.to} onClick={() => { leaving.current = true; setOpen(false); }} className={({ isActive }) => `inline-block rounded-full px-5 py-2.5 font-display text-2xl font-medium ${isActive ? 'bg-pink' : ''}`}>{item.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
