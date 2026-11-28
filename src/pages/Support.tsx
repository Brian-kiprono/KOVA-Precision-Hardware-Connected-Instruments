import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, Search } from 'lucide-react';
import { FAQ_ITEMS, FaqItem, TROUBLESHOOTING_GUIDES } from '../data/faq';
import { isValidEmail } from '../utils/helpers';
import { SectionHeading } from '../components/ui/SectionHeading';

const CATEGORIES: Array<'All' | FaqItem['category']> = [
  'All',
  'Hardware & 3D',
  'Service & Repair',
  'Warranty',
  'Orders & Delivery',
];

export const Support: React.FC = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | FaqItem['category']>('All');
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  // Contact form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [device, setDevice] = useState('Kova One');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const catMatch = category === 'All' || item.category === category;
      const textMatch =
        !q || item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [search, category]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setFormError('Please enter your name.');
      return;
    }
    if (!isValidEmail(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Please describe your question in at least 10 characters.');
      return;
    }
    setFormError(null);
    const refId = `SUP-${Math.floor(10000 + Math.random() * 90000)}`;
    setSubmittedTicket(refId);
    setFullName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="bg-[#F7F7F5] text-[#111214] pt-28 pb-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="KOVA Care & Technical Support"
          title="Documentation, service guides, and direct engineering help."
          description="Search our knowledge base, follow product setup guides, or reach a hardware specialist."
        />

        {/* Search & FAQ */}
        <section className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 rounded-xl border border-black/15 bg-white px-4 py-3">
              <Search className="h-4 w-4 text-[#5A5E66]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search warranty, USB-C DAC, battery service, calibration..."
                aria-label="Search support FAQs"
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="FAQ categories">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={category === cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    category === cat
                      ? 'bg-[#111214] text-white'
                      : 'bg-[#EFECE6] text-[#5A5E66] hover:text-[#111214]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-3">
              {filteredFaqs.length === 0 ? (
                <div className="rounded-xl border border-black/10 bg-white p-6 text-sm text-[#5A5E66]">
                  No FAQ entries matched "{search}". Try clearing your filter or send a message using the form.
                </div>
              ) : (
                filteredFaqs.map((item) => {
                  const open = openFaqId === item.id;
                  return (
                    <div key={item.id} className="rounded-xl border border-black/10 bg-white overflow-hidden">
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenFaqId(open ? null : item.id)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                      >
                        <div>
                          <span className="text-[11px] font-mono-tech text-[#D45B35]">{item.category}</span>
                          <h3 className="mt-0.5 text-sm sm:text-base font-semibold text-[#111214]">
                            {item.question}
                          </h3>
                        </div>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#5A5E66] transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <div className="border-t border-black/8 px-5 py-4 text-sm leading-relaxed text-[#5A5E66]">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-black/10 bg-white p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold">Contact Engineering Support</h2>
              <p className="mt-1.5 text-sm text-[#5A5E66]">
                Direct response within one business day from our Zurich & Munich service desk.
              </p>

              {submittedTicket ? (
                <div className="mt-6 rounded-lg border border-[#1D6B42]/25 bg-[#1D6B42]/5 p-5">
                  <div className="flex items-center gap-2 text-[#1D6B42] font-semibold text-sm">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Support Request Logged ({submittedTicket})</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#5A5E66]">
                    Your inquiry has been validated and queued for our hardware specialists.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedTicket(null)}
                    className="mt-4 text-xs font-medium text-[#111214] underline cursor-pointer"
                  >
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  <div>
                    <label htmlFor="sup-name" className="block text-xs font-medium">
                      Full Name
                    </label>
                    <input
                      id="sup-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Marcus Weber"
                      className="mt-1.5 w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#D45B35] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="sup-email" className="block text-xs font-medium">
                      Email Address
                    </label>
                    <input
                      id="sup-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="marcus@domain.com"
                      className="mt-1.5 w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#D45B35] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="sup-device" className="block text-xs font-medium">
                      Instrument
                    </label>
                    <select
                      id="sup-device"
                      value={device}
                      onChange={(e) => setDevice(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#D45B35] focus:outline-none"
                    >
                      <option value="Kova One">Kova One</option>
                      <option value="Kova Studio 15">Kova Studio 15</option>
                      <option value="Kova Chrono">Kova Chrono</option>
                      <option value="Kova Acoustic H1">Kova Acoustic H1</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="sup-msg" className="block text-xs font-medium">
                      How can we help?
                    </label>
                    <textarea
                      id="sup-msg"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe serial number, firmware version, or technical question..."
                      className="mt-1.5 w-full rounded-lg border border-black/15 px-3.5 py-2.5 text-sm focus:border-[#D45B35] focus:outline-none"
                    />
                  </div>

                  {formError && <p className="text-xs text-[#B33919]">{formError}</p>}

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#111214] py-3 text-sm font-medium text-white hover:bg-[#D45B35] transition-colors cursor-pointer"
                  >
                    Submit Support Request
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Product Troubleshooting Guides */}
        <section className="mt-20 border-t border-black/10 pt-16">
          <p className="text-xs font-mono-tech tracking-wider text-[#D45B35]">Quick Reference</p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
            Calibration & Setup Guides
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {TROUBLESHOOTING_GUIDES.map((guide) => (
              <div key={guide.id} className="rounded-xl border border-black/10 bg-white p-6">
                <span className="text-xs font-mono-tech text-[#D45B35]">{guide.productName}</span>
                <h3 className="mt-1 font-display text-lg font-semibold">{guide.title}</h3>
                <ol className="mt-4 space-y-2 text-sm text-[#5A5E66] list-decimal list-inside">
                  {guide.steps.map((step, i) => (
                    <li key={i} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>

        {/* Warranty Summary */}
        <section id="warranty" className="mt-16 rounded-xl border border-black/10 bg-[#EFECE6] p-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <p className="text-xs font-mono-tech text-[#D45B35]">Coverage Standard</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">Two-Year Hardware Warranty</h2>
            </div>
            <div className="md:col-span-2 text-sm leading-relaxed text-[#5A5E66] space-y-2">
              <p>
                Every KOVA device ships with a 24-month hardware warranty covering material defects, optical alignment, planar transducer matching, and battery cells below 80% rated capacity.
              </p>
              <p>
                Self-service battery and ear-pad kits remain stocked for five years following final production run.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Support;
