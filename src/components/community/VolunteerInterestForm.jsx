'use client';

import { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { VOLUNTEER_OPPORTUNITIES } from '@/data/communityContent';

const STORAGE_KEY = 'shareaplate_volunteer_interest';

const AVAILABILITY_OPTIONS = [
  'Weekdays',
  'Weekends',
  'Evenings',
  'Occasional events & drives',
];

export function VolunteerInterestForm() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    city: '',
    availability: AVAILABILITY_OPTIONS[1],
    interests: [VOLUNTEER_OPPORTUNITIES[0].title],
    notes: '',
  });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const toggleInterest = (title) => {
    setForm((prev) => {
      const exists = prev.interests.includes(title);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((item) => item !== title)
          : [...prev.interests, title],
      };
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    const name = form.fullName.trim();
    const email = form.email.trim();
    const city = form.city.trim();

    if (!name || !email || !city) {
      setError('Please enter your name, email address, and neighborhood or city.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.interests.length === 0) {
      setError('Please select at least one area where you would like to help.');
      return;
    }

    const record = {
      id: `vol-${Date.now()}`,
      fullName: name,
      email,
      city,
      availability: form.availability,
      interests: form.interests,
      notes: form.notes.trim(),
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
      `Name: ${submitted.fullName}`,
      `Email: ${submitted.email}`,
      `City / Neighborhood: ${submitted.city}`,
      `Availability: ${submitted.availability}`,
      `Areas of Interest: ${submitted.interests.join(', ')}`,
      submitted.notes ? `Notes: ${submitted.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const mailHref = `mailto:hello@shareaplate.org?subject=${encodeURIComponent(
      `Volunteer Interest — ${submitted.city}`
    )}&body=${encodeURIComponent(mailBody)}`;

    return (
      <div className="rounded-2xl border border-[#C6D5C0] dark:border-[#2C4231] bg-[#ECF0E8] dark:bg-[#162219] p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#3F5E45] dark:text-[#9FC0A3] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1.5">
            <h3 className="font-editorial text-2xl font-medium text-[#183228] dark:text-[#F4F0E8]">
              Interest saved — thank you, {submitted.fullName}
            </h3>
            <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
              Your volunteer note has been recorded in this browser for your reference. Submitting this form expresses interest and does not guarantee immediate placement or scheduled shifts.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
          <a
            href={mailHref}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-md bg-[#3F5E45] hover:bg-[#334C38] text-[#FBF8F3] dark:bg-[#8FB394] dark:hover:bg-[#A4C4A8] dark:text-[#121D14] text-sm font-semibold transition-colors"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Email this note to our team</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="inline-flex items-center justify-center h-11 px-5 rounded-md border border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7] text-sm font-semibold transition-colors cursor-pointer"
          >
            Submit another note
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
          Express volunteer interest
        </h3>
        <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA]">
          Share how and when you would like to help. Submitting expresses interest rather than guaranteeing placement.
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
          <label htmlFor="vol-name" className="block text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
            Full name
          </label>
          <input
            id="vol-name"
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            placeholder="Your name"
            className="w-full h-11 rounded-md border border-[#D8CEBC] bg-[#FBF8F3] px-3.5 text-sm text-[#183228] placeholder:text-[#7B8376] focus:outline-none focus:ring-2 focus:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8] dark:placeholder:text-[#7C887C]"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="vol-email" className="block text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
            Email address
          </label>
          <input
            id="vol-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            placeholder="you@example.com"
            className="w-full h-11 rounded-md border border-[#D8CEBC] bg-[#FBF8F3] px-3.5 text-sm text-[#183228] placeholder:text-[#7B8376] focus:outline-none focus:ring-2 focus:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8] dark:placeholder:text-[#7C887C]"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="vol-city" className="block text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
            Neighborhood or city
          </label>
          <input
            id="vol-city"
            type="text"
            required
            value={form.city}
            onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            placeholder="e.g., Eastside, Austin"
            className="w-full h-11 rounded-md border border-[#D8CEBC] bg-[#FBF8F3] px-3.5 text-sm text-[#183228] placeholder:text-[#7B8376] focus:outline-none focus:ring-2 focus:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8] dark:placeholder:text-[#7C887C]"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="vol-availability" className="block text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
            Preferred availability
          </label>
          <select
            id="vol-availability"
            value={form.availability}
            onChange={(e) => setForm((p) => ({ ...p, availability: e.target.value }))}
            className="w-full h-11 rounded-md border border-[#D8CEBC] bg-[#FBF8F3] px-3.5 text-sm text-[#183228] focus:outline-none focus:ring-2 focus:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8]"
          >
            {AVAILABILITY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
          Areas you would like to support
        </legend>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {VOLUNTEER_OPPORTUNITIES.map((opp) => {
            const checked = form.interests.includes(opp.title);
            return (
              <label
                key={opp.title}
                className={`flex items-start gap-2.5 rounded-md border p-3 text-sm cursor-pointer transition-colors ${
                  checked
                    ? 'border-[#3F5E45] bg-[#ECF0E8] dark:border-[#8FB394] dark:bg-[#19261C]'
                    : 'border-[#D8CEBC] bg-[#FBF8F3] hover:bg-[#F3ECE0] dark:border-[#2D3B34] dark:bg-[#101613] dark:hover:bg-[#18211C]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleInterest(opp.title)}
                  className="mt-0.5 accent-[#3F5E45] dark:accent-[#8FB394]"
                />
                <span className="font-medium text-[#183228] dark:text-[#F4F0E8]">{opp.title}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="vol-notes" className="block text-sm font-medium text-[#183228] dark:text-[#F4F0E8]">
          Anything else you would like to share (optional)
        </label>
        <textarea
          id="vol-notes"
          rows={3}
          value={form.notes}
          onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
          placeholder="Tell us about local groups you know, food safety experience, or how you prefer to help."
          className="w-full rounded-md border border-[#D8CEBC] bg-[#FBF8F3] px-3.5 py-2.5 text-sm text-[#183228] placeholder:text-[#7B8376] focus:outline-none focus:ring-2 focus:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8] dark:placeholder:text-[#7C887C]"
        />
      </div>

      <button
        type="submit"
        className="inline-flex w-full sm:w-auto items-center justify-center h-11 px-7 rounded-md bg-[#3F5E45] hover:bg-[#334C38] text-[#FBF8F3] dark:bg-[#8FB394] dark:hover:bg-[#A4C4A8] dark:text-[#121D14] text-sm font-semibold transition-colors cursor-pointer"
      >
        Save volunteer interest
      </button>
    </form>
  );
}
