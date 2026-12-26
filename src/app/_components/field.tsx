import type { ReactNode } from "react";

/** What a box on a form needs to be tied to its label and to what's wrong with it. */
export interface BoxProps {
  readonly id: string;
  readonly name: string;
  readonly "aria-invalid": boolean;
  readonly "aria-describedby": string | undefined;
}

interface FieldProps {
  readonly name: string;
  readonly label: string;
  readonly problem: string | undefined;
  readonly hint?: string;
  readonly children: (box: BoxProps) => ReactNode;
}

/** A label, the box it belongs to, and what's wrong with it (or a hint) underneath. */
export function Field({ name, label, problem, hint, children }: FieldProps) {
  const noteId = `${name}-note`;
  const note = problem ?? hint;
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children({
        id: name,
        name,
        "aria-invalid": problem !== undefined,
        "aria-describedby": note ? noteId : undefined,
      })}
      {note && (
        <p id={noteId} className={problem ? "problem" : "hint"}>
          {note}
        </p>
      )}
    </div>
  );
}
