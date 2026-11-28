import { ButtonLink } from "../components/ui/button-link.tsx";
import { PageState } from "../components/ui/page-state.tsx";

export function NotFoundPage() {
  return (
    <PageState
      title="This sock lost its pair"
      message="The page you're looking for doesn't exist (or ran off with the dryer)."
      action={<ButtonLink to="/shop">Browse all socks</ButtonLink>}
    />
  );
}
