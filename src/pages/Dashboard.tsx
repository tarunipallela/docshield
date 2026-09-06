import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useNavigate } from "react-router-dom";
import SOSButton from "@/components/SOSButton";
import BottomNav from "@/components/BottomNav";
import PanicVoiceDetector from "@/components/PanicVoiceDetector";
import { Activity, Shield } from "lucide-react";

// 🌐 NEW
import { useTranslation } from "react-i18next";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [contactCount, setContactCount] = useState(0);
  const [lastAlert, setLastAlert] = useState<string | null>(null);
  const [isAlertActive, setIsAlertActive] = useState(false);
  const [autoTrigger, setAutoTrigger] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  /* ---------------- 🔐 ROLE PROTECTION ---------------- */

  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/auth");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "user") {
        navigate("/auth");
        return;
      }

      setAuthorized(true);
    };

    checkUser();
  }, []);

  /* ---------------- 🚨 SOS TRIGGER ---------------- */

  const triggerSOS = async () => {
    if (!user) return;

    console.log("🚨 Automatic SOS Triggered (Voice Detection)");

    setAutoTrigger(true);

    await supabase.from("alerts").insert({
      user_id: user.id,
    });

    setIsAlertActive(true);
  };

  /* ---------------- FETCH DATA ---------------- */

  useEffect(() => {
    if (!user || !authorized) return;

    const fetchData = async () => {
      const { count } = await supabase
        .from("contacts")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      setContactCount(count ?? 0);

      const { data: alerts } = await supabase
        .from("alerts")
        .select("created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (alerts && alerts.length > 0) {
        const alertTime = new Date(alerts[0].created_at);

        const formattedTime = alertTime.toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          dateStyle: "medium",
          timeStyle: "medium",
        });

        setLastAlert(formattedTime);

        const now = new Date();
        const diff =
          (now.getTime() - alertTime.getTime()) / (1000 * 60);

        setIsAlertActive(diff <= 5);
      }
    };

    fetchData();
  }, [user, authorized]);

  /* ---------------- 🚫 PREVENT FLICKER ---------------- */

  if (!authorized) {
    return (
      <div className="p-6">
        {t("checkingAccess") || "Checking access..."}
      </div>
    );
  }

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-background pb-20">
      <PanicVoiceDetector onPanic={triggerSOS} />

      {/* HEADER */}
      <header className="bg-card border-b border-border/50 px-4 py-4">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/hospital-logo.png"
              alt="DocShield"
              className="w-9 h-9"
            />

            <div>
              <h1 className="text-sm font-bold text-foreground">
                DocShield
              </h1>

              <p className="text-[10px] text-muted-foreground">
                {t("doctorSafetySystem") || "Doctor Safety System"}
              </p>
            </div>
          </div>

          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${
              isAlertActive ? "bg-red-100" : "bg-safe/10"
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                isAlertActive ? "bg-red-600" : "bg-safe"
              }`}
            />

            <span
              className={`text-[10px] font-semibold ${
                isAlertActive ? "text-red-600" : "text-safe"
              }`}
            >
              {isAlertActive
                ? t("alertActive") || "ALERT ACTIVE"
                : t("safe")}
            </span>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="max-w-md mx-auto px-4 pt-8">
        <div className="grid grid-cols-2 gap-3 mb-8">
          {/* CONTACTS */}
          <div className="p-3.5 rounded-xl bg-card border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                {t("contacts")}
              </span>
            </div>

            <p className="text-2xl font-bold text-foreground">
              {contactCount}
            </p>

            <p className="text-[10px] text-muted-foreground">
              {t("registered")}
            </p>
          </div>

          {/* LAST ALERT */}
          <div className="p-3.5 rounded-xl bg-card border border-border/50">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                {t("lastAlert")}
              </span>
            </div>

            <p className="text-sm font-semibold">
              {lastAlert ?? t("noAlerts")} {/* ✅ FIXED */}
            </p>
          </div>
        </div>

        {/* SOS */}
        <SOSButton autoTrigger={autoTrigger} />

        <div className="mt-6 p-3 rounded-lg bg-warning/5 border border-warning/10 text-center">
          <p className="text-[11px] text-warning font-medium">
            ⚠️ {t("demoText") || "Prototype Demo — Alerts are simulated"}
          </p>
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Dashboard;