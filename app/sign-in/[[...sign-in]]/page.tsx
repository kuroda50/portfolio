import { ClerkProvider, SignIn } from "@clerk/nextjs";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  return (
    <ClerkProvider>
      <div className="flex flex-1 items-center justify-center px-4 py-16">
        <SignIn />
      </div>
    </ClerkProvider>
  );
}
