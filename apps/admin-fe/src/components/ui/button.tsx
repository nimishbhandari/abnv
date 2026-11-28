import type { ButtonHTMLAttributes } from "react";
import styles from "./button.module.css";

type Variant = "primary" | "secondary" | "danger" | "ghost";

export interface StyleProps {
  variant?: Variant;
  small?: boolean;
}

export const classes = ({ variant = "primary", small }: StyleProps, extra?: string) =>
  [styles.button, styles[variant], small && styles.small, extra].filter(Boolean).join(" ");

export function Button({
  variant,
  small,
  className,
  type = "button",
  ...rest
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={classes({ variant, small }, className)} {...rest} />;
}
