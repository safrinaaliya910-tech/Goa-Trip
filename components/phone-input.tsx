"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
  type CountryCode,
} from "libphonenumber-js/max";
import examples from "libphonenumber-js/mobile/examples";
import * as flags from "country-flag-icons/react/3x2";
import { Check, ChevronDown, Search } from "lucide-react";

type PhoneInputProps = {
  /** Full international number, e.g. "+919876543210" */
  value: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
  defaultCountry?: CountryCode;
};

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

const countries = getCountries()
  .map((code) => ({
    code,
    name: regionNames.of(code) ?? code,
    dial: getCountryCallingCode(code),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

function Flag({ code }: { code: CountryCode }) {
  const Svg = flags[code as keyof typeof flags];
  return Svg ? (
    <Svg className="h-3.5 w-5 shrink-0" aria-hidden="true" />
  ) : (
    <span className="w-5 shrink-0 text-xs">{code}</span>
  );
}

// Adds the country's spacing, e.g. 9876543210 -> 98765 43210
function formatNational(digits: string, country: CountryCode) {
  if (!digits) return "";
  const dial = getCountryCallingCode(country);
  const full = new AsYouType().input(`+${dial}${digits}`);
  return full.slice(dial.length + 1).trim();
}

function toValue(digits: string, country: CountryCode) {
  if (!digits) return "";
  const parsed = parsePhoneNumberFromString(digits, country);
  return parsed?.number ?? `+${getCountryCallingCode(country)}${digits}`;
}

export function PhoneInput({
  value,
  onChange,
  onEnter,
  inputRef,
  defaultCountry = "IN",
}: PhoneInputProps) {
  const initial = parsePhoneNumberFromString(value);
  const [country, setCountry] = useState<CountryCode>(
    initial?.country ?? defaultCountry
  );
  const [text, setText] = useState(() =>
    initial?.country
      ? formatNational(initial.nationalNumber, initial.country)
      : ""
  );
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [touched, setTouched] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<number | null>(null);

  const isValid = isValidPhoneNumber(value);

  // Keeps the cursor in place while the number is being re-formatted
  useLayoutEffect(() => {
    if (caretRef.current === null || !inputRef.current) return;
    let position = 0;
    let seen = 0;
    while (position < text.length && seen < caretRef.current) {
      if (/\d/.test(text[position])) seen++;
      position++;
    }
    inputRef.current.setSelectionRange(position, position);
    caretRef.current = null;
  });

  // Close the dropdown when clicking outside
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, "");
    if (!q) return countries;
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase() === q ||
        c.dial.startsWith(q)
    );
  }, [query]);

  const update = (digits: string, nextCountry: CountryCode) => {
    setText(formatNational(digits, nextCountry));
    onChange(toValue(digits, nextCountry));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    // Pasted, autofilled or typed with "+": detect the country automatically
    if (raw.trim().startsWith("+")) {
      const clean = "+" + raw.replace(/\D/g, "").slice(0, 15);
      const typer = new AsYouType();
      typer.input(clean);
      const detected = typer.getCountry();
      const national = typer.getNumber()?.nationalNumber;
      if (detected && national) {
        setCountry(detected);
        update(national, detected);
      } else {
        setText(clean);
        onChange(clean.length > 1 ? clean : "");
      }
      return;
    }

    let digits = raw.replace(/\D/g, "");
    let caret = raw.slice(0, e.target.selectionStart ?? raw.length).replace(/\D/g, "").length;

    // Backspace on a space should still delete the digit before it
    const deletedSeparator =
      raw.length < text.length && digits === text.replace(/\D/g, "");
    if (deletedSeparator && caret > 0) {
      digits = digits.slice(0, caret - 1) + digits.slice(caret);
      caret--;
    }

    if (validatePhoneNumberLength(digits, country) === "TOO_LONG") return;

    caretRef.current = caret;
    update(digits, country);
  };

  const selectCountry = (code: CountryCode) => {
    setCountry(code);
    setOpen(false);
    setQuery("");
    update(text.startsWith("+") ? "" : text.replace(/\D/g, ""), code);
    inputRef.current?.focus();
  };

  const example = getExampleNumber(country, examples);
  const placeholder = example
    ? formatNational(example.nationalNumber, country)
    : "Phone number";
  const showError = touched && text !== "" && !isValid;

  return (
    <div ref={wrapperRef} className="relative">
      <div
        className={`flex border bg-background transition-colors focus-within:border-primary ${
          showError ? "border-[#E57373]" : "border-border"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            setQuery("");
          }}
          aria-label={`Country code: ${regionNames.of(country)} +${getCountryCallingCode(country)}`}
          aria-expanded={open}
          className="flex shrink-0 items-center gap-2 border-r border-border px-3 text-sm text-foreground hover:text-primary"
        >
          <Flag code={country} />
          <span>+{getCountryCallingCode(country)}</span>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </button>

        <input
          ref={inputRef}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={text}
          placeholder={placeholder}
          aria-invalid={showError}
          aria-label="Phone number"
          onChange={handleChange}
          onBlur={() => setTouched(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onEnter?.();
            }
          }}
          className="w-full min-w-0 bg-transparent px-4 py-3 font-[Arial,sans-serif] text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>

      {showError && (
        <p className="mt-2 text-xs font-medium text-[#E57373]">
          Enter a valid phone number for {regionNames.of(country)}
        </p>
      )}

      {open && (
        <div className="absolute left-0 top-12 z-50 w-full min-w-64 border border-border bg-card shadow-xl">
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (filtered[0]) selectCountry(filtered[0].code);
                }
                if (e.key === "Escape") setOpen(false);
              }}
              placeholder="Search country or code"
              aria-label="Search country or code"
              className="w-full bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>

          <ul className="max-h-60 overflow-y-auto">
            {filtered.map((c) => (
              <li key={c.code}>
                <button
                  type="button"
                  onClick={() => selectCountry(c.code)}
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm text-foreground hover:bg-primary/10"
                >
                  <Flag code={c.code} />
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="text-muted-foreground">+{c.dial}</span>
                  {c.code === country && <Check className="h-4 w-4 text-primary" />}
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-3 py-3 text-sm text-muted-foreground">No country found</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}