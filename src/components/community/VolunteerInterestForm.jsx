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
      <div className="rounded-[24px] border border-[#BBF7D0] dark:border-[#166534] bg-[#F0FDF4] dark:bg-[#0F291A] p-8 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#16A34A] dark:text-[#4ADE80] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1.5">
            <h3 className="font-display text-2xl font-bold text-foreground">
              Interest saved — thank you, {submitted.fullName}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your volunteer note has been recorded in this browser for your reference. Submitting this form expresses interest and does not guarantee immediate placement or scheduled shifts.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={mailHref}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold transition-colors"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Email this note to our team</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="inline-flex items-center justify-center h-11 px-5 rounded-full border border-border bg-card text-foreground text-sm font-semibold hover:bg-secondary transition-colors cursor-pointer"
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
      className="rounded-[24px] border border-border/80 bg-card p-6 sm:p-8 shadow-soft space-y-6"
    >
      <div className="space-y-1">
        <h3 className="font-display text-2xl font-bold text-foreground">
          Express volunteer interest
        </h3>
        <p className="text-sm text-muted-foreground">
          Share how and when you would like to help. Submitting expresses interest rather than guaranteeing placement.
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
          <label htmlFor="vol-name" className="block text-sm font-medium text-foreground">
            Full name
          </label>
          <input
            id="vol-name"
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            placeholder="Your name"
            className="w-full h-11 rounded-xl border border-border bg-input-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="vol-email" className="block text-sm font-medium text-foreground">
            Email address
          </label>
          <input
            id="vol-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            placeholder="you@example.com"
            className="w-full h-11 rounded-xl border border-border bg-input-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="vol-city" className="block text-sm font-medium text-foreground">
            Neighborhood or city
          </label>
          <input
            id="vol-city"
            type="text"
            required
            value={form.city}
            onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            placeholder="e.g., Eastside, Austin"
            className="w-full h-11 rounded-xl border border-border bg-input-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="vol-availability" className="block text-sm font-medium text-foreground">
            Preferred availability
          </label>
          <select
            id="vol-availability"
            value={form.availability}
            onChange={(e) => setForm((p) => ({ ...p, availability: e.target.value }))}
            className="w-full h-11 rounded-xl border border-border bg-input-background px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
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
        <legend className="text-sm font-medium text-foreground">
          Areas you would like to support
        </legend>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {VOLUNTEER_OPPORTUNITIES.map((opp) => {
            const checked = form.interests.includes(opp.title);
            return (
              <label
                key={opp.title}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm cursor-pointer transition-colors ${
                  checked
                    ? 'border-[#16A34A] bg-[#F0FDF4] dark:border-[#22C55E] dark:bg-[#0F291A]'
                    : 'border-border hover:bg-secondary'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleInterest(opp.title)}
                  className="mt-0.5 accent-[#16A34A]"
                />
                <span className="font-medium text-foreground">{opp.title}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label htmlFor="vol-notes" className="block text-sm font-medium text-foreground">
          Anything else you would like to share (optional)
        </label>
        <textarea
          id="vol-notes"
          rows={3}
          value={form.notes}
          onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
          placeholder="Tell us about local groups you know, food safety experience, or how you prefer to help."
          className="w-full rounded-xl border border-border bg-input-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <button
        type="submit"
        className="inline-flex items-center justify-center h-11 px-7 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold shadow-[0_8px_20px_-6px_rgba(22,163,74,0.45)] transition-all cursor-pointer"
      >
        Save volunteer interest
      </button>
    </form>
  );
}
