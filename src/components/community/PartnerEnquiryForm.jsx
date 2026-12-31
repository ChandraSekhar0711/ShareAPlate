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
      <div className="rounded-2xl border border-[#DFD5C3] dark:border-[#27332D] bg-[#F3ECE0] dark:bg-[#151C18] p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#A45638] dark:text-[#D98F72] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1.5">
            <h3 className="font-editorial text-2xl font-medium text-[#183228] dark:text-[#F4F0E8]">
              Enquiry saved — thank you, {submitted.contactName}
            </h3>
            <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
              We saved your partnership enquiry for {submitted.organizationName} in this browser for reference. Send it directly via email so our team can follow up on verified onboarding steps.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
          <a
            href={mailHref}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Email partnership enquiry</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="inline-flex items-center justify-center h-11 px-5 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7] text-sm font-semibold transition-colors cursor-pointer"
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
      className="rounded-2xl border border-[#E5DCCB] dark:border-[#26332D] bg-[#FFFDF9] dark:bg-[#161E1A] p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-1">
        <h3 className="font-editorial text-2xl font-medium text-[#183228] dark:text-[#F4F0E8]">
          Start a partnership conversation
        </h3>
        <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA]">
          Tell us about your kitchen, cafe, pantry, campus, or community organization.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-[#C98570] bg-[#FDF2EE] dark:border-[#7A3F2D] dark:bg-[#2A1712] px-4 py-3 text-sm text-[#943E24] dark:text-[#F0B4A1]"
        >
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="ptr-org" className="block text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
            Organization name
          </label>
          <input
            id="ptr-org"
            type="text"
            required
            value={form.organizationName}
            onChange={(e) => setForm((p) => ({ ...p, organizationName: e.target.value }))}
            placeholder="e.g., Cornerstone Bakery"
            className="w-full h-11 rounded-md border border-[#D8CEBC] bg-[#FBF8F3] px-3.5 text-sm text-[#183228] placeholder:text-[#7B8376] focus:outline-none focus:ring-2 focus:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8] dark:placeholder:text-[#7C887C]"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ptr-type" className="block text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
            Organization type
          </label>
          <select
            id="ptr-type"
            value={form.partnerType}
            onChange={(e) => setForm((p) => ({ ...p, partnerType: e.target.value }))}
            className="w-full h-11 rounded-md border border-[#D8CEBC] bg-[#FBF8F3] px-3.5 text-sm text-[#183228] focus:outline-none focus:ring-2 focus:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8]"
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
          <label htmlFor="ptr-contact" className="block text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
            Contact person
          </label>
          <input
            id="ptr-contact"
            type="text"
            required
            value={form.contactName}
            onChange={(e) => setForm((p) => ({ ...p, contactName: e.target.value }))}
            placeholder="Full name"
            className="w-full h-11 rounded-md border border-[#D8CEBC] bg-[#FBF8F3] px-3.5 text-sm text-[#183228] placeholder:text-[#7B8376] focus:outline-none focus:ring-2 focus:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8] dark:placeholder:text-[#7C887C]"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ptr-email" className="block text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
            Work email
          </label>
          <input
            id="ptr-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            placeholder="team@organization.org"
            className="w-full h-11 rounded-md border border-[#D8CEBC] bg-[#FBF8F3] px-3.5 text-sm text-[#183228] placeholder:text-[#7B8376] focus:outline-none focus:ring-2 focus:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8] dark:placeholder:text-[#7C887C]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="ptr-city" className="block text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
          City or service area
        </label>
        <input
          id="ptr-city"
          type="text"
          required
          value={form.city}
          onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
          placeholder="Neighborhood or city"
          className="w-full h-11 rounded-md border border-[#D8CEBC] bg-[#FBF8F3] px-3.5 text-sm text-[#183228] placeholder:text-[#7B8376] focus:outline-none focus:ring-2 focus:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8] dark:placeholder:text-[#7C887C]"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="ptr-message" className="block text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
          How would you like to collaborate? (optional)
        </label>
        <textarea
          id="ptr-message"
          rows={3}
          value={form.message}
          onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
          placeholder="Typical surplus type, preferred pickup schedule, or community drive ideas."
          className="w-full rounded-md border border-[#D8CEBC] bg-[#FBF8F3] px-3.5 py-2.5 text-sm text-[#183228] placeholder:text-[#7B8376] focus:outline-none focus:ring-2 focus:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8] dark:placeholder:text-[#7C887C]"
        />
      </div>

      <button
        type="submit"
        className="inline-flex w-full sm:w-auto items-center justify-center h-11 px-7 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-sm font-semibold transition-colors cursor-pointer"
      >
        Save partnership enquiry
      </button>
    </form>
  );
}
