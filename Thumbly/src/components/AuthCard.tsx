import type { ReactNode } from "react";
import { Link } from "react-router-dom";
type Props = {
  title: string;
  description: string;
  children: ReactNode;
  footerText: string;
  footerLink: string;
  footerLabel: string;
};
export default function AuthCard({
  title,
  description,
  children,
  footerText,
  footerLink,
  footerLabel,
}: Props) {
  return (
    <main className="h-screen sm:block flex flex-col justify-center items-center bg-background px-5 py-12 sm:py-2">
      <section className=" mx-auto max-w-md rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-9">
        <Link
          to="/"
          className="mb-8 sm:mb-2 inline-flex items-center gap-2 font-display text-lg font-extrabold text-primary"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-white">
            N
          </span>
          nishin.local
        </Link>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-heading">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-body">{description}</p>
        <div className="mt-7 ">{children}</div>
        <p className="mt-7 border-t border-border pt-5 text-center text-sm text-body">
          {footerText}{" "}
          <Link
            to={footerLink}
            className="font-bold text-primary hover:underline"
          >
            {footerLabel}
          </Link>
        </p>
      </section>
    </main>
  );
}
