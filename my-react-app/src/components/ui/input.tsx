type Props = React.InputHTMLAttributes<HTMLInputElement> & { label: string };

export function Input({ label, id, className = "", ...rest }: Props) {
  const inputId = id ?? rest.name;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label htmlFor={inputId} style={{ fontSize: 12, color: "var(--mut)" }}>
        {label}
      </label>
      <input
        id={inputId}
        {...rest}
        className={`w-full ${className}`.trim()}
      />
    </div>
  );
}
