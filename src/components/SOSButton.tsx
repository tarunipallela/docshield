import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, MapPin, X, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// 🌐 ADD THIS
import { useTranslation } from "react-i18next";

type SOSState = "idle" | "countdown" | "locating" | "sent";

/* TELEGRAM CONFIG */
const TELEGRAM_BOT_TOKEN =
  "8685295546:AAFK57xcHUQzH3MWnU3paxP3R-wwq-2UArU";
const TELEGRAM_CHAT_ID = "6464312030";

interface Props {
  autoTrigger?: boolean;
}

const SOSButton = ({ autoTrigger = false }: Props) => {
  const { user } = useAuth();
  const { toast } = useToast();

  // 🌐 ADD THIS
  const { t } = useTranslation();

  const [state, setState] = useState<SOSState>("idle");
  const [countdown, setCountdown] = useState(3);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [contactCount, setContactCount] = useState(0);

  const alertInterval = useRef<NodeJS.Timeout | null>(null);

  /* RESET */
  const resetState = useCallback(() => {
    if (alertInterval.current) {
      clearInterval(alertInterval.current);
      alertInterval.current = null;
    }

    setState("idle");
    setCountdown(3);
    setLocation(null);
  }, []);

  /* AUTO TRIGGER */
  useEffect(() => {
    if (autoTrigger && state === "idle") {
      handleSOS();
    }
  }, [autoTrigger]);

  /* COUNTDOWN */
  useEffect(() => {
    if (state !== "countdown") return;

    if (countdown <= 0) {
      setState("locating");
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [state, countdown]);

  /* LOCATION + ALERT LOOP */
  useEffect(() => {
    if (state !== "locating") return;
    if (!user) return;

    const startAlertLoop = async () => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const coords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };

          setLocation(coords);

          const mapsLink = `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;

          const { data: contacts } = await supabase
            .from("contacts")
            .select("*")
            .eq("user_id", user.id);

          const numContacts = contacts?.length ?? 0;
          setContactCount(numContacts);

          await supabase.from("alerts").insert({
            user_id: user.id,
            doctor_name: user.email,
            latitude: coords.lat.toString(),
            longitude: coords.lng.toString(),
            contacts_notified: numContacts,
            status: "ACTIVE",
          });

          const doctorName = user.email?.split("@")[0] ?? "Doctor";

          const sendTelegram = async (lat: number, lng: number) => {
            const message = `
🚨 DOCTOR EMERGENCY ALERT

👩‍⚕ Doctor: ${doctorName}
📧 Email: ${user.email}

📍 Location
https://www.google.com/maps?q=${lat},${lng}

🕒 Time
${new Date().toLocaleString()}

📱 Contacts Notified: ${numContacts}

⚠ Immediate assistance required
`;

            try {
              await fetch(
                `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    chat_id: TELEGRAM_CHAT_ID,
                    text: message,
                  }),
                }
              );
            } catch (err) {
              console.error("Telegram error:", err);
            }
          };

          await sendTelegram(coords.lat, coords.lng);

          alertInterval.current = setInterval(() => {
            navigator.geolocation.getCurrentPosition(async (pos) => {
              const lat = pos.coords.latitude;
              const lng = pos.coords.longitude;

              setLocation({ lat, lng });

              await sendTelegram(lat, lng);
            });
          }, 15000);

          setState("sent");
        },
        () => {
          toast({
            title: "Location Error",
            description: "Please enable GPS location.",
            variant: "destructive",
          });
          resetState();
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    };

    startAlertLoop();
  }, [state, user, resetState]);

  const handleSOS = () => {
    setState("countdown");
    setCountdown(3);
  };

  const handleCancel = () => {
    if (alertInterval.current) {
      clearInterval(alertInterval.current);
      alertInterval.current = null;
    }

    resetState();

    toast({
      title: "Alert Cancelled",
      description: "Emergency alert stopped.",
    });
  };

  const mapsLink =
    location &&
    `https://www.google.com/maps?q=${location.lat},${location.lng}`;

  /* ALERT ACTIVE UI */
  if (state === "sent" && location) {
    return (
      <div className="flex flex-col items-center gap-6 p-6">
        <div className="w-20 h-20 rounded-full bg-safe/10 flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10 text-safe" />
        </div>

        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold">
            {t("alertActive") || "Emergency Alert Active"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("sendingAlerts") || "Telegram alert sending every 15 seconds"}
          </p>
        </div>

        <div className="w-full p-4 rounded-xl bg-card border space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-primary" />
            <span>
              {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
            </span>
          </div>

          <a
            href={mapsLink!}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center py-2 rounded-lg bg-primary/10 text-primary text-sm font-medium"
          >
            {t("openMaps") || "Open in Google Maps →"}
          </a>
        </div>

        <Button variant="destructive" onClick={handleCancel} className="w-full">
          <X className="w-4 h-4" /> {t("cancelAlert") || "Cancel Alert"}
        </Button>
      </div>
    );
  }

  /* COUNTDOWN UI */
  if (state === "countdown") {
    return (
      <div className="flex flex-col items-center gap-6 p-6">
        <div className="text-6xl font-bold text-emergency">{countdown}</div>

        <Button variant="outline" size="lg" onClick={handleCancel}>
          <X className="w-4 h-4" /> {t("cancelAlert") || "Cancel Alert"}
        </Button>
      </div>
    );
  }

  /* LOCATING UI */
  if (state === "locating") {
    return (
      <div className="flex flex-col items-center gap-4 p-6">
        <MapPin className="w-10 h-10 animate-pulse text-warning" />
        <p className="text-sm text-muted-foreground">
          {t("fetchingLocation") || "Fetching your location..."}
        </p>
      </div>
    );
  }

  /* DEFAULT UI */
  return (
    <div className="flex flex-col items-center gap-6 p-6">
      <button
        onClick={handleSOS}
        className={cn(
          "w-40 h-40 rounded-full flex flex-col items-center justify-center",
          "bg-emergency text-white shadow-lg active:scale-95 transition"
        )}
      >
        <AlertTriangle className="w-10 h-10 mb-1" />
        <span className="text-2xl font-extrabold">SOS</span>
      </button>

      {/* ✅ FIXED HERE */}
      <p className="text-sm text-muted-foreground text-center max-w-[240px]">
        {t("sosText")}
      </p>
    </div>
  );
};

export default SOSButton;