import * as React from "react";
import { Input } from "@/components/ui/input";
import { maskBRL, parseBRL } from "@/lib/calc";

interface Props extends Omit<React.ComponentProps<"input">, "onChange" | "value"> {
  value: number;
  onValueChange: (value: number) => void;
}

export const CurrencyInput = React.forwardRef<HTMLInputElement, Props>(
  ({ value, onValueChange, ...props }, ref) => {
    const [display, setDisplay] = React.useState(() =>
      value > 0 ? maskBRL(String(Math.round(value * 100))) : "",
    );

    React.useEffect(() => {
      const expected = value > 0 ? maskBRL(String(Math.round(value * 100))) : "";
      // keep external value in sync without disturbing typing
      if (parseBRL(display) !== value) setDisplay(expected);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    return (
      <Input
        ref={ref}
        inputMode="numeric"
        placeholder="R$ 0,00"
        value={display}
        onChange={(e) => {
          const masked = maskBRL(e.target.value);
          setDisplay(masked);
          onValueChange(parseBRL(masked));
        }}
        {...props}
      />
    );
  },
);
CurrencyInput.displayName = "CurrencyInput";
