'use client';

import { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { PARTNER_TYPES } from '@/data/communityContent';

const STORAGE_KEY = 'shareaplate_partner_enquiry';

export function PartnerEnquiryForm() {
  const [form, setForm] = useState({
    organizationName: '',
    contactName: '',
    email: '',
    partnerType: PARTNER_TYPES[0],
    city: '',
    message: '',
  });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    const organizationName = form.organizationName.trim();
    const contactName = form.contactName.trim();
    const email = form.email.trim();
    const city = form.city.trim();

    if (!organizationName || !contactName || !email || !city) {
      setError('Please complete your organization name, contact name, email, and city.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid contact email address.');
      return;
    }

    const record = {
      id: `ptr-${Date.now()}`,
      organizationName,
      contactName,
      email,
      partnerType: form.partnerType,
      city,
      message: form.message.trim(),
      submittedAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...existing].slice(0, 10)));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }

    setSubmitted(record);
  };

  if (submitted) {
    const mailBody = [
      `Organization: ${submitted.organizationName}`,
      `Type: ${submitted.partnerType}`,
      `Contact: ${submitted.contactName}`,
      `Email: ${submitted.email}`,
      `City: ${submitted.city}`,
      submitted.message ? `Details: ${submitted.message}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const mailHref = `mailto:hello@shareaplate.org?subject=${encodeURIComponent(
      `Partnership Enquiry — ${submitted.organizationName}`
    )}&body=${encodeURIComponent(mailBody)}`;

    return (
      <div className="rounded-[24px] border border-[#DDD6FE] dark:border-[#5B21B6] bg-[#F5F3FF] dark:bg-[#21153A] p-8 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#7C3AED] dark:text-[#A78BFA] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1.5">
            <h3 className="font-display text-2xl font-bold text-foreground">
              Enquiry saved — thank you, {submitted.contactName}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              We saved your partnership enquiry for {submitted.organizationName} in this browser for reference. Send it directly via email so our team can follow up on verified onboarding steps.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={mailHref}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#A855F7] hover:brightness-105 text-white text-sm font-semibold transition-all"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Email partnership enquiry</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="inline-flex items-center justify-center h-11 px-5 rounded-full border border-border bg-card text-foreground text-sm font-semibold hover:bg-secondary transition-colors cursor-pointer"
          >
            Edit or submit another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[24px] border border-border/80 bg-card p-6 sm:p-8 shadow-soft space-y-6"
    >
      <div className="space-y-1">
        <h3 className="font-display text-2xl font-bold text-foreground">
          Start a partnership conversation
        </h3>
        <p className="text-sm text-muted-foreground">
          Tell us about your kitchen, cafe, pantry, campus, or community organization.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="ptr-org" className="block text-sm font-medium text-foreground">
            Organization name
          </label>
          <input
            id="ptr-org"
            type="text"
            required
            value={form.organizationName}
            onChange={(e) => setForm((p) => ({ ...p, organizationName: e.target.value }))}
            placeholder="e.g., Cornerstone Bakery"
            className="w-full h-11 rounded-xl border border-border bg-input-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ptr-type" className="block text-sm font-medium text-foreground">
            Organization type
          </label>
          <select
            id="ptr-type"
            value={form.partnerType}
            onChange={(e) => setForm((p) => ({ ...p, partnerType: e.target.value }))}
            className="w-full h-11 rounded-xl border border-border bg-input-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {PARTNER_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="ptr-contact" className="block text-sm font-medium text-foreground">
            Contact person
          </label>
          <input
            id="ptr-contact"
            type="text"
            required
            value={form.contactName}
            onChange={(e) => setForm((p) => ({ ...p, contactName: e.target.value }))}
            placeholder="Full name"
            className="w-full h-11 rounded-xl border border-border bg-input-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ptr-email" className="block text-sm font-medium text-foreground">
            Work email
          </label>
          <input
            id="ptr-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            placeholder="team@organization.org"
            className="w-full h-11 rounded-xl border border-border bg-input-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="ptr-city" className="block text-sm font-medium text-foreground">
          City or service area
        </label>
        <input
          id="ptr-city"
          type="text"
          required
          value={form.city}
          onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
          placeholder="Neighborhood or city"
          className="w-full h-11 rounded-xl border border-border bg-input-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="ptr-message" className="block text-sm font-medium text-foreground">
          How would you like to collaborate? (optional)
        </label>
        <textarea
          id="ptr-message"
          rows={3}
          value={form.message}
          onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
          placeholder="Typical surplus type, preferred pickup schedule, or community drive ideas."
          className="w-full rounded-xl border border-border bg-input-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <button
        type="submit"
        className="inline-flex items-center justify-center h-11 px-7 rounded-full bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#A855F7] hover:brightness-105 text-white text-sm font-semibold shadow-[0_8px_22px_-6px_rgba(139,92,246,0.5)] transition-all cursor-pointer"
      >
        Save partnership enquiry
      </button>
    </form>
  );
}
