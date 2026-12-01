import { useState } from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useStateContext } from "../context/stateContext";
import { sendSuggestion } from "../features/suggestion/suggestionApis";
import toast from "react-hot-toast";
export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const { contactInfo } = useStateContext();
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;

    try {
      setSent(true);
      const data = await sendSuggestion({subject:form.subject.value,message:form.message.value});
      
      event.target.reset()
      toast.success(data?.message)

    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
      toast.error(error?.response?.data?.message || error?.message);
    } finally {
      setSent(false);
    }
  }
  return (
    <main>
      <section className="bg-primary px-5 py-14 text-white sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-extrabold uppercase tracking-[.18em] text-accent">
            Contact us
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">
            We’re here to help.
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-primary-light/80">
            Have a question, need help finding a worker, or want to list your
            service? Send us a message.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-[.8fr_1.2fr] lg:px-8 lg:py-16">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-heading">
            Get in touch
          </h2>
          <p className="mt-2 text-sm leading-6 text-body">
            These are example contact details for the demo. Replace them with
            your real contact information before launch.
          </p>
          <div className="mt-6 grid gap-3">
            <a
              href={`tel:${contactInfo?.customerContact?.phone}`}
              className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 hover:bg-primary-light"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-light text-primary">
                <Phone size={20} />
              </span>
              <span>
                <span className="block text-xs font-semibold text-muted">
                  Phone
                </span>
                <span className="mt-1 block text-sm font-bold text-heading">
                  {contactInfo?.mobileNumber}
                </span>
              </span>
            </a>
            <a
              href={`https://wa.me/${contactInfo?.customerContact?.phone}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 hover:bg-primary-light"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-light text-primary">
                <MessageCircle size={20} />
              </span>
              <span>
                <span className="block text-xs font-semibold text-muted">
                  WhatsApp
                </span>
                <span className="mt-1 block text-sm font-bold text-heading">
                  {contactInfo?.whatsappNumber}
                </span>
              </span>
            </a>
            <a
              href="mailto:suhaib200425@gmail.com"
              className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 hover:bg-primary-light"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-light text-primary">
                <Mail size={20} />
              </span>
              <span>
                <span className="block text-xs font-semibold text-muted">
                  Email
                </span>
                <span className="mt-1 block text-sm font-bold text-heading">
                  {contactInfo?.email}
                </span>
              </span>
            </a>
            <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-light text-primary">
                <MapPin size={20} />
              </span>
              <span>
                <span className="block text-xs font-semibold text-muted">
                  Service area
                </span>
                <span className="mt-1 block text-sm font-bold text-heading">
                  {contactInfo?.mainBranchLocation?.branchName}
                </span>

                <span className="mt-1 block text-xs font-thin text-heading">
                  {contactInfo?.mainBranchLocation?.addressLine1}
                </span>
              </span>
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-2xl font-extrabold text-heading">
            Send us a message
          </h2>
          <p className="mt-2 text-sm text-body">
            All fields are required. We’ll use your details to respond to your
            enquiry.
          </p>
          <form onSubmit={submit} className="mt-6 space-y-3">
            <label className="w-full text-sm font-semibold text-heading">
              Subject
              <input
                name="subject"
                required
                className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 font-normal outline-none focus:border-primary"
                placeholder="How can we help?"
              />
            </label>
            <label className="text-sm font-semibold text-heading ">
              Message
              <textarea
                name="message"
                required
                rows={5}
                className="mt-2 w-full resize-y rounded-xl border border-border bg-background px-4 py-3 font-normal outline-none focus:border-primary"
                placeholder="Tell us a little more..."
              />
            </label>

            <button disabled={sent} className="w-50 rounded-xl bg-primary px-5 py-3.5 text-sm font-extrabold text-white hover:bg-primary-hover sm:col-span-2">
              {sent?"Sending...":"Send message"}
            </button>
          </form>
        </div>
      </section>
      {/* <section className="bg-surface px-5 py-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="font-display text-2xl font-extrabold text-heading">
            Frequently asked questions
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              [
                "How do I contact a worker?",
                "Open a service or worker profile and use the call or WhatsApp buttons.",
              ],
              [
                "Do I need an account to browse?",
                "No. You can browse services and contact workers without registering.",
              ],
              [
                "How can I list my service?",
                "Send us a message with your service details and contact information.",
              ],
            ].map(([question, answer]) => (
              <article
                key={question}
                className="rounded-2xl border border-border bg-background p-5"
              >
                <h3 className="font-bold text-heading">{question}</h3>
                <p className="mt-2 text-sm leading-6 text-body">{answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section> */}
    </main>
  );
}
