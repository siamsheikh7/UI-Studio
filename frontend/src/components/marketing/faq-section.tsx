import { ChevronDown } from "lucide-react";

const questions = [
  {
    question: "What is UI Studio?",
    answer: "UI Studio is a website-building foundation with private project management and AI-assisted generation. It accepts a brief, requests structured design data from a configured provider, validates the result, and saves it to your project.",
  },
  {
    question: "How does AI website generation work?",
    answer: "Create a project and submit a brief. The backend calls the configured OpenAI, Google Gemini, or Anthropic adapter, checks the response against the shared Design schema, and saves a valid design. Requests run synchronously.",
  },
  {
    question: "Can I edit websites manually?",
    answer: "The current frontend supports project details and generation. A DOM-based visual editor is not implemented yet; it is planned for a later phase.",
  },
  {
    question: "Can I use a reference website or screenshot?",
    answer: "You can include a reference URL in your brief. The current service passes the URL as text context; it does not fetch or analyze the referenced page. Screenshot upload is not available because storage upload infrastructure is not configured.",
  },
  {
    question: "Does UI Studio support responsive websites?",
    answer: "You can describe responsive requirements in the generation brief. Device-specific previews and responsive editing controls are not currently available.",
  },
  {
    question: "Can I export my website?",
    answer: "Independent Next.js project export is not implemented yet. The current phase saves validated design data to your project.",
  },
  {
    question: "Which AI providers are supported?",
    answer: "The backend includes adapters for OpenAI, Google Gemini, and Anthropic. Configure the selected provider and its API key on the server to make live generation requests.",
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="mx-auto max-w-[900px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="max-w-2xl">
        <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">Frequently asked questions</p>
        <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[42px]">Know what’s here today.</h2>
        <p className="mt-4 text-[13px] leading-6 text-secondary-text">Straight answers about the current product foundation and what is still in progress.</p>
      </div>
      <div className="mt-9 divide-y divide-border border-y border-border">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-4 text-left text-[13px] font-medium marker:hidden [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown className="h-4 w-4 shrink-0 text-secondary-text transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <p className="max-w-3xl pb-5 pr-8 text-[12px] leading-6 text-secondary-text">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
