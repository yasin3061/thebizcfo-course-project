import { Field } from "./field";

interface TextFieldProps {
  readonly name: string;
  readonly label: string;
  readonly value: string;
  readonly problem: string | undefined;
  readonly hint?: string;
  readonly multiline?: boolean;
}

/** One labelled box on a form, with what's wrong with it underneath. */
export function TextField({ value, multiline, ...field }: TextFieldProps) {
  return (
    <Field {...field}>
      {(box) =>
        multiline ? (
          <textarea rows={3} defaultValue={value} {...box} />
        ) : (
          <input type="text" defaultValue={value} {...box} />
        )
      }
    </Field>
  );
}
