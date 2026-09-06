import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Heart, AlertTriangle } from "lucide-react";

// 🌐 MULTILINGUAL
import { useTranslation } from "react-i18next";
import i18n from "@/lib/i18n";

const Auth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation();

  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<"user" | "admin">("user");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        if (!data.user) throw new Error("User not found");

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role, status")
          .eq("id", data.user.id)
          .single();

        if (profileError) throw profileError;

        if (profile.status !== "approved") {
          await supabase.auth.signOut();
          toast({
            title: "Access Pending",
            description: "Your account is awaiting admin approval.",
            variant: "destructive",
          });
          return;
        }

        if (profile.role !== role) {
          await supabase.auth.signOut();

          toast({
            title: "Wrong Credentials",
            description:
              role === "admin"
                ? "You are not authorized as Admin"
                : "Invalid User credentials",
            variant: "destructive",
          });
          return;
        }

        if (role === "admin") {
          navigate("/admin");
        } else {
          navigate("/");
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone,
              department,
            },
          },
        });

        if (error) throw error;
        if (!data.user) throw new Error("User creation failed");

        const { error: profileError } = await supabase.from("profiles").upsert({
          id: data.user.id,
          name: fullName,
          phone: phone,
          department: department,
          role: "user",
          status: "pending",
        });

        if (profileError) throw profileError;

        toast({
          title: "Registration successful",
          description: "Your account is awaiting admin approval.",
        });

        navigate("/auth");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">

        {/* 🌐 LANGUAGE DROPDOWN */}
        <div className="flex justify-end">
          <select
            value={localStorage.getItem("lang") || "en"}
            onChange={(e) => {
              const lang = e.target.value;
              i18n.changeLanguage(lang);
              localStorage.setItem("lang", lang);
            }}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-border bg-card shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary transition"
          >
            <option value="en">🌐 English</option>
            <option value="hi">🇮🇳 हिन्दी</option>
            <option value="te">🇮🇳 తెలుగు</option>
          </select>
        </div>

        {/* HEADER */}
        <div className="text-center space-y-3">
          <img
            src="/hospital-logo.png"
            alt="DocShield Logo"
            className="w-20 h-20 mx-auto"
          />

          <h1 className="text-2xl font-bold">DocShield</h1>

          <p className="text-sm text-muted-foreground">
            Real-Time Emergency Protection System for Doctors
          </p>
        </div>

        {/* INFO */}
        <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/10">
          <Heart className="w-5 h-5 text-primary" />
          <p className="text-xs text-muted-foreground">
            Instant emergency alerts with GPS location to your registered emergency responders
          </p>
        </div>

        {/* CARD */}
        
        <Card>
          <CardHeader>
            <CardTitle>
              {isLogin ? t("signIn") : "Create Account"}
            </CardTitle>

            <CardDescription>
              {isLogin
                ? t("loginContinue")
                : "Join the DocShield Network"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">

              {isLogin && (
                <div className="flex gap-6 justify-center">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={role === "user"}
                      onChange={() => setRole("user")}
                    />
                    {t("user")}
                  </label>

                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={role === "admin"}
                      onChange={() => setRole("admin")}
                    />
                    {t("admin")}
                  </label>
                </div>
              )}

              {!isLogin && (
                <>
                  <div className="space-y-2">
                    <Label>{t("fullName")}</Label>
                    <Input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>{t("phone")}</Label>
                      <Input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>{t("department")}</Label>
                      <Input
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label>{t("email")}</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>{t("password")}</Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isLogin
                  ? t("signIn")
                  : "Sign Up"}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-primary hover:underline"
              >
                {isLogin
                  ? "Don't have an account? Sign Up"
                  : "Already have an account? Sign In"}
              </button>
            </div>
          </CardContent>
        </Card>


        <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1">
          <AlertTriangle className="w-3 h-3" />
          Demonstration prototype — alerts are simulated
        </p>

      </div>
    </div>
  );
};

export default Auth;