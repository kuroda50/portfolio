import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "連絡先" };

export default function ContactPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">連絡先</h1>
        <p className="text-sm text-muted">
          お仕事のご相談・ご質問など、お気軽にお問い合わせください。
        </p>
      </div>
      <ContactForm />
    </div>
  );
}
