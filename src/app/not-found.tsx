import Link from "next/link";

export default function NotFoundPage() {
  return (
    <>
      <h1>Not found</h1>
      <p>There is nothing at this address.</p>
      <p>
        <Link href="/">Go to the first screen</Link>
      </p>
    </>
  );
}
