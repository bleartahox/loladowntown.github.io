"use client";

import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
} from "react";

type Opt = { value: string; label: string; disabled: boolean };
type Props = SelectHTMLAttributes<HTMLSelectElement> & { ref?: Ref<HTMLSelectElement> };

/** Reads <option> children into plain data (works on the server too). */
function readOptions(children: ReactNode): Opt[] {
  const out: Opt[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const p = child.props as { value?: string | number; children?: ReactNode; disabled?: boolean };
    const label = Children.toArray(p.children).join("");
    out.push({ value: String(p.value ?? label), label, disabled: !!p.disabled });
  });
  return out;
}

/** Bottom edge of the nearest ancestor that clips overflow (or the viewport). */
function clipBottom(el: HTMLElement): number {
  let bottom = window.innerHeight;
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o !== "visible") bottom = Math.min(bottom, p.getBoundingClientRect().bottom);
  }
  return bottom;
}

/**
 * Lola dropdown: the same underlined field as every other input, opening an
 * editorial list in the site's colours instead of the browser's grey menu.
 * A visually hidden native <select> stays underneath, so form posts,
 * react-hook-form registration and onChange handlers keep working unchanged.
 */
export function Select({ id, className = "", children, ref, disabled, "aria-invalid": invalid, ...rest }: Props) {
  const uid = useId();
  const buttonId = id ?? `sel-${uid}`;
  const listId = `${buttonId}-list`;
  const native = useRef<HTMLSelectElement | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const opts = readOptions(children);
  const initial = rest.value ?? rest.defaultValue;
  const [value, setValue] = useState(initial !== undefined ? String(initial) : (opts[0]?.value ?? ""));
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [active, setActive] = useState(0);

  const setRefs = useCallback(
    (el: HTMLSelectElement | null) => {
      native.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );

  // The native select is the source of truth (react-hook-form may set it
  // directly), so mirror it after every render; the guard stops any loop.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- must run after every render
  useLayoutEffect(() => {
    const v = native.current?.value;
    if (v !== undefined && v !== value) setValue(v);
  });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    list.current?.focus({ preventScroll: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const selectedIndex = Math.max(0, opts.findIndex((o) => o.value === value));
  const label = opts[selectedIndex]?.label ?? "";

  function openList() {
    if (disabled || !opts.length) return;
    const b = button.current;
    if (b) {
      const rect = b.getBoundingClientRect();
      const below = clipBottom(b) - rect.bottom;
      setUp(below < Math.min(320, opts.length * 46 + 16) && rect.top > below);
    }
    setActive(selectedIndex);
    setOpen(true);
  }

  function close(focusButton = true) {
    setOpen(false);
    if (focusButton) button.current?.focus({ preventScroll: true });
  }

  function choose(i: number) {
    const o = opts[i];
    const el = native.current;
    if (!o || o.disabled || !el) return;
    if (el.value !== o.value) {
      el.value = o.value;
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
    setValue(o.value);
    close();
  }

  function step(from: number, dir: 1 | -1) {
    for (let i = from + dir; i >= 0 && i < opts.length; i += dir) if (!opts[i].disabled) return i;
    return from;
  }

  function onButtonKey(e: KeyboardEvent<HTMLButtonElement>) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openList();
    }
  }

  function onListKey(e: KeyboardEvent<HTMLUListElement>) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => step(a, 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => step(a, -1));
        break;
      case "Home":
        e.preventDefault();
        setActive(step(-1, 1));
        break;
      case "End":
        e.preventDefault();
        setActive(step(opts.length, -1));
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
      default:
        if (e.key.length === 1) {
          const k = e.key.toLowerCase();
          const i = opts.findIndex((o, n) => n > active && !o.disabled && o.label.toLowerCase().startsWith(k));
          const j = i >= 0 ? i : opts.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(k));
          if (j >= 0) setActive(j);
        }
    }
  }

  return (
    <div ref={wrap} className="select-wrap">
      <button
        ref={button}
        id={buttonId}
        type="button"
        className={`${className} select-btn`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        data-invalid={invalid ? "true" : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onButtonKey}
      >
        <span className="min-w-0 flex-1 truncate">{label}</span>
      </button>
      <select ref={setRefs} {...rest} aria-invalid={invalid} disabled={disabled} tabIndex={-1} aria-hidden="true" className="select-native">
        {children}
      </select>
      {open && (
        <ul
          ref={list}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={buttonId}
          aria-activedescendant={`${listId}-${active}`}
          className="select-list"
          data-up={up ? "" : undefined}
          onKeyDown={onListKey}
        >
          {opts.map((o, i) => (
            <li
              key={`${o.value}-${i}`}
              id={`${listId}-${i}`}
              data-index={i}
              role="option"
              aria-selected={o.value === value}
              aria-disabled={o.disabled || undefined}
              data-active={i === active ? "" : undefined}
              className="select-option"
              onPointerMove={() => !o.disabled && setActive(i)}
              onClick={() => choose(i)}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
