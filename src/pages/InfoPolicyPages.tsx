import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Droplets,
  HelpCircle,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { HOMEPAGE_FAQS, siteConfig } from '@/lib/config';
import { useCatalogue } from '@/context/CatalogueContext';
import { usePageMeta } from '@/lib/usePageMeta';
import { JsonLd } from '@/components/JsonLd';

export type PolicyType = 'privacy' | 'terms' | 'return' | 'shipping' | 'notice';

interface PolicySection {
  heading: string;
  paragraphs: string[];
}

interface PolicyDoc {
  title: string;
  eyebrow: string;
  path: string;
  summary: string;
  updatedLabel: string;
  sections: PolicySection[];
}

export function AboutPage() {
  usePageMeta(
    'About Us | Auro Water',
    'Learn about Auro Water’s structured catalogue of domestic RO purifiers, commercial and industrial RO plants, water softeners, dispensers, and spares.',
    '/about-us'
  );

  const { categories, products, brands } = useCatalogue();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Auro Water',
    description:
      'Auro Water online product catalogue for domestic RO systems, commercial/industrial water treatment plants, water dispensers, softeners, and filtration spares.',
    url: `${siteConfig.siteUrl}/about-us`,
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-3 pb-12 sm:px-6 lg:px-8">
      <JsonLd data={jsonLd} />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
        <nav aria-label="Breadcrumb" className="mb-4 hidden text-xs text-slate-500 md:block">
          <Link to="/" className="hover:text-[#0369A1]">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-900">About Us</span>
        </nav>

        <p className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
          About Auro Water
        </p>
        <h1 className="mt-1.5 font-display text-xl font-bold tracking-tight text-slate-800 sm:text-4xl sm:text-[#172338]">
          Structured Water Purification &amp; Treatment Catalogue
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Auro Water brings together residential water purifiers, commercial and industrial RO
          plants, dispensers, water softeners, and standard replacement spares into one searchable,
          transparent catalogue. Whether you are selecting a domestic drinking water unit or sizing
          a multi-stage commercial system, every listing is organized by application, brand,
          specifications, and confirmed availability.
        </p>

        {/* Live Catalogue Snapshot */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-[#F7FAFF] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0369A1]">
              Active Catalogue
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#172338]">
              {products.length > 0 ? `${products.length} Products` : '60+ Products'}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Domestic RO, UV/UF units, commercial systems, and replacement cartridges.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#F7FAFF] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#009B1C]">
              Categories &amp; Brands
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#172338]">
              {categories.length > 0 ? `${categories.length} Categories` : 'Multiple Categories'} &middot;{' '}
              {brands.length > 0 ? `${brands.length} Brands` : 'Verified Brands'}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Filter easily by technology, model/SKU, capacity, and intended usage.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-[#F7FAFF] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#172338]">
              Guided Ordering
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#172338]">
              COD &amp; Online
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Supports direct Cash on Delivery, Razorpay online payments, and technical enquiries.
            </p>
          </div>
        </div>

        {/* Key Pillars */}
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 p-5">
            <Droplets className="h-6 w-6 text-[#0369A1]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-base font-bold text-[#172338]">
              Application-First Selection
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Clear separation between high-TDS borewell RO solutions, low-TDS UV/UF purifiers,
              hard-water softeners, and institutional dispensers so buyers match the right stage to
              their source water.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-5">
            <PackageCheck className="h-6 w-6 text-[#009B1C]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-base font-bold text-[#172338]">
              Compatible Spares &amp; Membranes
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Standardized SKUs for 10&quot; and 20&quot; housings, inline sediment/carbon filters,
              booster pumps, and 1812/4040/8040 RO membranes keep routine maintenance predictable.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-5">
            <ShieldCheck className="h-6 w-6 text-[#0369A1]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-base font-bold text-[#172338]">
              Transparent Guidance
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Where water quality, LPH sizing, or site plumbing affects pricing or installation
              scope, our team confirms specifications directly before dispatch.
            </p>
          </div>
        </div>

        {/* Verified Company & Contact Summary */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
          <h2 className="font-display text-lg font-bold text-[#172338]">
            Registered Operations &amp; Support
          </h2>
          <div className="mt-4 grid gap-4 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#172338]">{siteConfig.companyName}</p>
                <p className="text-xs text-slate-600">{siteConfig.businessAddressLine1}</p>
                <p className="text-xs text-slate-600">{siteConfig.businessAddressLine2}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#009B1C]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#172338]">Phone Support</p>
                <a
                  href={`tel:${siteConfig.contactPhone.replace(/[^\d+]/g, '')}`}
                  className="text-xs font-medium text-[#0369A1] hover:underline"
                >
                  {siteConfig.contactPhone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#172338]">Email &amp; Enquiries</p>
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="text-xs font-medium text-[#0369A1] hover:underline"
                >
                  {siteConfig.contactEmail}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0369A1] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#075985]"
            >
              <span>Browse Full Catalogue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/enquiry"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#172338] hover:border-[#0369A1] hover:text-[#0369A1]"
            >
              <span>Get Product Guidance</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HelpPage() {
  usePageMeta(
    'Help & Support | Auro Water',
    'Get help choosing water purifiers, checking TDS suitability, placing COD or online orders, tracking deliveries, and contacting Auro Water support.',
    '/help'
  );

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOMEPAGE_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-3 pb-12 sm:px-6 lg:px-8">
      <JsonLd data={faqJsonLd} />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
        <nav aria-label="Breadcrumb" className="mb-4 hidden text-xs text-slate-500 md:block">
          <Link to="/" className="hover:text-[#0369A1]">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-900">Help</span>
        </nav>

        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0369A1]">
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          <span>Help Center</span>
        </div>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#172338] sm:text-4xl">
          How Can We Help You?
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Quick answers on selecting the right water purifier, managing orders and saved addresses,
          shipping, and reaching the Auro Water support team.
        </p>

        {/* Quick Action Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/enquiry"
            className="group rounded-xl border border-slate-200 bg-slate-50/60 p-5 transition hover:border-[#0369A1]/40 hover:bg-white hover:shadow-sm"
          >
            <Droplets className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-sm font-bold text-[#172338] group-hover:text-[#0369A1]">
              Product Guidance
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Share your water source &amp; TDS to get matched with the right RO/UV/UF system.
            </p>
          </Link>

          <Link
            to="/account"
            className="group rounded-xl border border-slate-200 bg-slate-50/60 p-5 transition hover:border-[#0369A1]/40 hover:bg-white hover:shadow-sm"
          >
            <CheckCircle2 className="h-5 w-5 text-[#009B1C]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-sm font-bold text-[#172338] group-hover:text-[#0369A1]">
              Orders &amp; Saved Addresses
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Review your order status, payment reference, and saved delivery addresses.
            </p>
          </Link>

          <Link
            to="/shipping-policy"
            className="group rounded-xl border border-slate-200 bg-slate-50/60 p-5 transition hover:border-[#0369A1]/40 hover:bg-white hover:shadow-sm"
          >
            <Truck className="h-5 w-5 text-[#0369A1]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-sm font-bold text-[#172338] group-hover:text-[#0369A1]">
              Shipping &amp; Delivery
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Estimated pan-India dispatch timelines and delivery inspection checklist.
            </p>
          </Link>

          <Link
            to="/return-policy"
            className="group rounded-xl border border-slate-200 bg-slate-50/60 p-5 transition hover:border-[#0369A1]/40 hover:bg-white hover:shadow-sm"
          >
            <RotateCcw className="h-5 w-5 text-[#009B1C]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-sm font-bold text-[#172338] group-hover:text-[#0369A1]">
              Returns &amp; Cancellations
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              How to cancel before dispatch or report transit damage after delivery.
            </p>
          </Link>
        </div>

        {/* Common Customer Questions */}
        <div className="mt-10">
          <h2 className="font-display text-xl font-bold text-[#172338]">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 space-y-3">
            {HOMEPAGE_FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-xl border border-slate-200 bg-white p-5 open:border-[#0369A1]/40 open:shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-sm font-bold text-[#172338] sm:text-base">
                  <span>{faq.question}</span>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-transform group-open:rotate-45 group-open:bg-[#E0F2FE] group-open:text-[#0369A1]">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>

        {/* Direct Support Strip */}
        <div className="mt-10 flex flex-col justify-between gap-4 rounded-2xl border border-[#0369A1]/20 bg-[#E0F2FE]/60 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-base font-bold text-[#172338]">
              Still need direct assistance?
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Call{' '}
              <a
                href={`tel:${siteConfig.contactPhone.replace(/[^\d+]/g, '')}`}
                className="font-semibold text-[#0369A1] hover:underline"
              >
                {siteConfig.contactPhone}
              </a>{' '}
              or email{' '}
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-semibold text-[#0369A1] hover:underline"
              >
                {siteConfig.contactEmail}
              </a>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985] sm:text-sm"
            >
              <span>Contact Us</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/enquiry"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#172338] hover:border-[#0369A1] hover:text-[#0369A1] sm:text-sm"
            >
              <span>Online Enquiry</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const POLICY_DOCS: Record<PolicyType, PolicyDoc> = {
  privacy: {
    title: 'Privacy Policy',
    eyebrow: 'Legal & Data Protection',
    path: '/privacy-policy',
    summary:
      'Information submitted through Auro Water customer registration, saved addresses, enquiry forms, and checkout is used strictly to fulfill orders, verify payments, and provide water treatment guidance.',
    updatedLabel: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        paragraphs: [
          'When you create an account, place an order, or submit an enquiry on Auro Water, we collect the contact and delivery details you provide: full name, mobile number, email address, delivery street address, state/union territory, city/district, postal PIN code, and optional company name or GSTIN.',
        ],
      },
      {
        heading: '2. How Your Data Is Used & Stored',
        paragraphs: [
          'Your profile details, saved delivery addresses, orders, wishlists, and product enquiries are stored in our PostgreSQL database strictly to process Cash on Delivery (COD) or online orders, coordinate dispatch, track order status, and respond to technical enquiries.',
          'Passwords are stored using cryptographic hashing and are never stored or exposed in plain text.',
        ],
      },
      {
        heading: '3. Online Payments & Security',
        paragraphs: [
          'Online card, UPI, and NetBanking transactions are handled directly via Razorpay Checkout. Auro Water stores only Razorpay order/payment reference IDs and verification status—never raw card numbers, CVVs, or UPI PINs.',
        ],
      },
      {
        heading: '4. Sharing & Data Requests',
        paragraphs: [
          `We do not sell personal data to third parties. Contact and delivery information is shared only with authorized logistics partners or service coordinators as required to deliver your order. To request updates or deletion of your account information, contact ${siteConfig.contactEmail} or call ${siteConfig.contactPhone}.`,
        ],
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    eyebrow: 'Terms of Use',
    path: '/terms',
    summary:
      'By browsing Auro Water, creating a customer account, submitting an enquiry, or placing an order, you agree to these terms governing product availability, pricing, payments, and delivery.',
    updatedLabel: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Customer Accounts & Accuracy',
        paragraphs: [
          'Users may register as Individual / Home or Business / Commercial accounts. You are responsible for maintaining accurate delivery addresses and keeping your login credentials confidential.',
        ],
      },
      {
        heading: '2. Catalogue Specifications & Availability',
        paragraphs: [
          'Product descriptions, variant options, prices (displayed in Indian Rupees ₹), and availability indicators are maintained in the catalogue and confirmed prior to dispatch. Commercial/industrial RO plants marked for enquiry require raw-water and capacity confirmation before final quotation.',
        ],
      },
      {
        heading: '3. Orders, Pricing & Payment Modes',
        paragraphs: [
          'Eligible products can be ordered via Cash on Delivery (COD) or online payment via Razorpay Checkout. Orders are confirmed subject to stock availability and serviceable delivery pin codes.',
        ],
      },
      {
        heading: '4. Warranty, Installation & Governing Contact',
        paragraphs: [
          `Warranty coverage and installation support follow the specific manufacturer or product terms stated on each product detail page and confirmed invoice. For formal support or clarifications, write to ${siteConfig.contactEmail} or ${siteConfig.companyName}, ${siteConfig.businessAddress}.`,
        ],
      },
    ],
  },
  return: {
    title: 'Return & Cancellation Policy',
    eyebrow: 'Orders & Refunds',
    path: '/return-policy',
    summary:
      'Clear guidelines for order cancellation prior to dispatch, inspecting shipments on arrival, and handling returns or refunds for damaged or incorrect items.',
    updatedLabel: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Order Cancellation Before Dispatch',
        paragraphs: [
          `If you need to cancel an order before it is shipped, contact our support team immediately at ${siteConfig.contactPhone} or ${siteConfig.contactEmail} with your Order Number (e.g., AW-...). Orders cancelled prior to dispatch incur no cancellation fee.`,
        ],
      },
      {
        heading: '2. Inspecting Packages on Delivery',
        paragraphs: [
          'Please inspect the outer packaging for physical damage, leakage, or tampering before accepting delivery from the courier or transport carrier. If the parcel appears damaged or opened, note it with the delivery agent and contact our support desk right away with photos.',
        ],
      },
      {
        heading: '3. Return Eligibility (Damaged or Wrong Item)',
        paragraphs: [
          'Replacement or return requests are accepted for items delivered in damaged condition, with manufacturing defects covered on arrival, or mismatched against your confirmed order SKU. Items must be unused and returned with original packaging, fittings, and accessories.',
          'Custom-configured commercial/industrial RO plants, electrical spares once installed, or opened filtration consumables (membranes/cartridges) are generally non-returnable unless defective or incorrect upon delivery.',
        ],
      },
      {
        heading: '4. Refund Processing',
        paragraphs: [
          'For approved cancellations or returns of prepaid online orders (Razorpay), refunds are initiated back to the original payment method. COD refund settlements, when applicable, are coordinated directly via bank/UPI transfer after returned item inspection.',
        ],
      },
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    eyebrow: 'Dispatch & Delivery',
    path: '/shipping-policy',
    summary:
      'Information on how Auro Water processes, dispatches, and coordinates pan-India delivery for domestic purifiers, water dispensers, and commercial water treatment equipment.',
    updatedLabel: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Dispatch & Delivery Timelines',
        paragraphs: [
          'Ready-to-ship domestic purifiers and water dispensers are generally dispatched through courier or transport partners with typical estimated delivery across serviceable Indian pin codes within 2 to 5 business days after confirmation (timelines vary by destination and carrier schedules).',
          'Commercial and industrial RO plants or made-to-order systems ship via dedicated surface freight after technical and schedule confirmation.',
        ],
      },
      {
        heading: '2. Delivery Verification & Tamper Check',
        paragraphs: [
          'At the time of delivery, verify that parcel seals and cartons are intact before signing receipt or settling a Cash on Delivery (COD) payment. Report any transit damage immediately with your Order Number.',
        ],
      },
      {
        heading: '3. Accurate Delivery Address & Contact',
        paragraphs: [
          'Customers can save multiple verified addresses with State, City/District, and PIN code on Checkout so future orders route smoothly without repeated entry. Ensure your mobile number remains reachable for courier coordination.',
        ],
      },
      {
        heading: '4. Dispatch Support Desk',
        paragraphs: [
          `For shipment status updates or freight coordination, reach ${siteConfig.companyName} at ${siteConfig.contactPhone} or ${siteConfig.contactEmail}. Dispatch hub address: ${siteConfig.businessAddress}.`,
        ],
      },
    ],
  },
  notice: {
    title: 'Catalogue & Sample Data Notice',
    eyebrow: 'Catalogue Information',
    path: '/catalogue-notice',
    summary:
      'This catalogue combines verified product records with clearly marked sample entries during inventory onboarding. Administrators can manage all products, variants, categories, and brands from the Admin Console or CSV importer.',
    updatedLabel: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Sample Record Labelling',
        paragraphs: [
          'Any demonstration product entries are marked explicitly as Sample Records so buyers and staff can distinguish sample entries from active commercial stock.',
        ],
      },
      {
        heading: '2. Specification & Pricing Confirmation',
        paragraphs: [
          'Final system pricing, spare compatibility, and delivery scope are always confirmed based on current catalogue records in PostgreSQL.',
        ],
      },
    ],
  },
};

export function PolicyPage({ type }: { type: PolicyType }) {
  const doc = POLICY_DOCS[type];

  usePageMeta(doc.title, doc.summary, doc.path);

  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: doc.title,
    description: doc.summary,
    url: `${siteConfig.siteUrl}${doc.path}`,
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-3 pb-12 sm:px-6 lg:px-8">
      <JsonLd data={pageJsonLd} />

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
        <nav aria-label="Breadcrumb" className="mb-4 hidden text-xs text-slate-500 md:block">
          <Link to="/" className="hover:text-[#0369A1]">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-900">{doc.title}</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
            {doc.eyebrow}
          </p>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600">
            {doc.updatedLabel}
          </span>
        </div>

        <h1 className="mt-1.5 font-display text-xl font-bold tracking-tight text-slate-800 sm:text-4xl sm:text-[#172338]">
          {doc.title}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {doc.summary}
        </p>

        {doc.sections.length > 0 && (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {doc.sections.map((section) => (
              <section
                key={section.heading}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6"
              >
                <h2 className="font-display text-base font-bold text-[#172338]">
                  {section.heading}
                </h2>
                <div className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-slate-600">
                  {section.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Cross-links to all policy & info pages */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-slate-600">
            <span className="font-semibold text-[#172338]">Related Pages:</span>
            <Link to="/about-us" className="hover:text-[#0369A1] hover:underline">
              About Us
            </Link>
            <Link to="/help" className="hover:text-[#0369A1] hover:underline">
              Help
            </Link>
            <Link to="/privacy-policy" className="hover:text-[#0369A1] hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#0369A1] hover:underline">
              Terms &amp; Conditions
            </Link>
            <Link to="/return-policy" className="hover:text-[#0369A1] hover:underline">
              Return &amp; Cancellation Policy
            </Link>
            <Link to="/shipping-policy" className="hover:text-[#0369A1] hover:underline">
              Shipping Policy
            </Link>
            <Link to="/contact" className="hover:text-[#0369A1] hover:underline">
              Contact Us
            </Link>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-[#0369A1]" aria-hidden="true" />
            <span>{siteConfig.businessAddressShort}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
