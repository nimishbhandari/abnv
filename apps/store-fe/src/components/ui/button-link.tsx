import type { ReactNode } from "react";
import { Link } from "react-router";
import { classes, type StyleProps } from "./button.tsx";

interface ButtonLinkProps extends StyleProps {
  to: string;
  children: ReactNode;
  className?: string;
}

export function ButtonLink({ to, children, className, ...style }: ButtonLinkProps) {
  return (
    <Link to={to} className={classes(style, className)}>
      {children}
    </Link>
  );
}
