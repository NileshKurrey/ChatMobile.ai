import { SignUp } from "@clerk/nextjs";

/** Sign-up page rendering the Clerk `<SignUp>` component. */
export default function Page() {
  return <SignUp forceRedirectUrl={"/"} />;
}
