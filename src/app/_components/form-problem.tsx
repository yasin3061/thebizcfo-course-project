/** What is wrong with a form as a whole, rather than with one of its boxes. */
export function FormProblem({ problem }: { readonly problem: string | undefined }) {
  if (!problem) return null;
  return (
    <p className="problem" role="alert">
      {problem}
    </p>
  );
}
