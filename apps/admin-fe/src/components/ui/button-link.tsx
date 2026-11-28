import type { ReactNode } from "react";
import { Link } from "react-router";
import { classes, type StyleProps } from "./button.tsx";

export function ButtonLink({
  to,
  children,
  ...style
}: StyleProps & { to: string; children: ReactNode }) {
  return (
    <Link to={to} className={classes(style)}>
      {children}
    </Link>
  );
}
