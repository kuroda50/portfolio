import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { getProfile } from "@/lib/queries";

export const metadata: Metadata = { title: "連絡先" };

export default async function ContactPage() {
  const profile = await getProfile();

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">連絡先</h1>
        <p className="text-sm text-muted">
          お仕事のご相談・ご質問など、お気軽にお問い合わせください。
        </p>
      </div>
      <ContactForm />
      {(profile?.githubUrl || profile?.xUrl) && (
        <div className="flex flex-col gap-2 border-t border-border pt-6 text-sm text-muted">
          <p>SNS からのご連絡も可能です:</p>
          <div className="flex gap-3">
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                GitHub ↗
              </a>
            )}
            {profile.xUrl && (
              <a
                href={profile.xUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                X (Twitter) ↗
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
