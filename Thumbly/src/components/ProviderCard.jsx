import { Clock3, MapPin, MessageCircle, Star } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import normalizeList from "../utils/normalizeList";
import { useAuth } from "../context/authContext";
import { useStateContext } from "../context/stateContext";

export default function ProviderCard({ provider, serviceName }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { contactInfo } = useStateContext();

  const locationsText = normalizeList(provider?.locations).join(", ") || "—";
  const services = Array.isArray(provider?.services) ? provider.services : [];
  const visibleServices = services.slice(0, 2);
  const extraServicesCount = Math.max(
    services.length - visibleServices.length,
    0,
  );

  const handleMessageClick = () => {
    // Redirect to login page if the user is not authenticated
    if (!user) {
      navigate("/login");
      return;
    }

    // Format the provider's phone number by removing non-digits and adding the 91 country code if needed
    const rawPhone = String(
      contactInfo?.whatsappNumber || provider?.phone || "",
    ).replace(/\D/g, "");
    const formattedPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;

    // Validate that a valid phone number exists before proceeding
    if (!formattedPhone) {
      alert("Provider phone number is not available.");
      return;
    }

    // Extract and format the provider's services into a comma-separated string
    const serviceNames = services
      .map((s) => s?.title || s)
      .filter(Boolean)
      .join(", ");

    // Compose the pre-filled WhatsApp message containing provider details
    const messageText = `Hello ${provider?.fakename || "there"},
I found your profile on Thumbly.in and would like to enquire about your services.

*Provider Details:*
• Name: ${provider?.name || "—"}
• Services: ${serviceName || serviceNames || "—"}
• Location: ${locationsText}

Please let me know your availability.`;

    // Build the WhatsApp click-to-chat URL and open it in a new browser tab
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
      messageText,
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <article className="group  rounded-3xl border border-border bg-background p-3.5 sm:p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl">
      <div className="flex flex-row sm:flex-row gap-4">
        {/* Image Section */}
        <div className="relative shrink-0 self-start sm:self-start">
          <div className="h-30 min-w-auto sm:h-40 sm:w-40 overflow-hidden rounded-2xl border border-border/60 bg-surface">
            <img
              src={provider?.imageUrl || "/defaultProfile.jpg"}
              alt={provider?.name || "Service Provider"}
              className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.src = "/defaultProfile.jpg";
              }}
            />
          </div>

          {/* Rating Badge */}
          {provider?.rating !== undefined && provider?.rating !== null && (
            <div className="mt-2 flex items-center justify-center sm:justify-start gap-1 text-xs font-bold text-heading">
              <Star
                size={14}
                fill="currentColor"
                className="text-accent shrink-0"
              />
              <span>{provider.rating}</span>
              {provider?.reviews !== undefined && (
                <span className="font-normal text-muted">
                  ({provider.reviews})
                </span>
              )}
            </div>
          )}
        </div>

        {/* Details Section */}
        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            {/* Name & Availability */}
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-base sm:text-lg font-extrabold text-heading truncate">
                {provider?.name}
              </h3>
              {provider?.available !== undefined && (
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    provider.available
                      ? "bg-primary-light text-primary"
                      : "bg-surface text-muted"
                  }`}
                >
                  {provider.available ? "Available" : "Soon"}
                </span>
              )}
            </div>

            {/* Description */}
            {provider?.description && (
              <p className="mt-1 text-xs sm:text-sm text-body line-clamp-2 leading-relaxed">
                {provider.description}
              </p>
            )}

            {/* Location & Experience */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-body">
              <p className="flex items-center gap-1.5 min-w-0">
                <MapPin size={14} className="text-muted shrink-0" />
                <span className="truncate">{locationsText}</span>
              </p>
              <p className="flex items-center gap-1.5 shrink-0">
                <Clock3 size={14} className="text-muted shrink-0" />
                <span>
                  {provider?.experience
                    ? `${provider.experience} experience`
                    : "Fresher"}
                </span>
              </p>
            </div>

            {/* Services + Extra Count Circle */}
            {services.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {visibleServices.map((service, idx) => (
                  <span
                    key={service?._id || service?.id || service?.title || idx}
                    className="rounded-lg bg-primary-light px-2.5 py-1 text-[11px] font-semibold text-primary"
                  >
                    {service?.title || service}
                  </span>
                ))}

                {extraServicesCount > 0 && (
                  <span
                    title={`${extraServicesCount} more services`}
                    className="inline-flex h-6 min-w-6 px-1.5 items-center justify-center rounded-full bg-primary text-[11px] font-extrabold text-white shadow-xs"
                  >
                    +{extraServicesCount}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons (Mobile & Desktop) */}
      <div className="mt-1 flex items-center gap-2.5 pt-2 border-t border-border/50">
        <button
          type="button"
          onClick={handleMessageClick}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition hover:bg-primary-hover cursor-pointer"
        >
          <MessageCircle size={15} />
          <span>Message</span>
        </button>

        <Link
          to={`/providers/${provider?.id || provider?._id}`}
          className="flex flex-1 sm:flex-initial items-center justify-center rounded-xl border border-border bg-surface/50 px-4 py-2.5 text-xs sm:text-sm font-bold text-primary transition hover:bg-primary-light"
        >
          Details
        </Link>
      </div>
    </article>
  );
}
