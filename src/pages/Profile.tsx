import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import BottomNav from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { LogOut, User, Save } from "lucide-react";

// 🌐 ADD THIS
import { useTranslation } from "react-i18next";

const Profile = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation(); // 🌐

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error(error);
        return;
      }

      if (data) {
        setFullName(data.name || "");
        setPhone(data.phone || "");
        setDepartment(data.department || "");
      }
    };

    fetchProfile();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;

    setLoading(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        name: fullName.trim(),
        phone: phone.trim(),
        department: department.trim(),
      })
      .eq("id", user.id);

    if (error) {
      toast({
        title: t("error"),
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: t("profileUpdated") || "Profile Updated Successfully",
      });
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-card border-b border-border/50 px-4 py-4">
        <div className="max-w-md mx-auto">
          <h1 className="text-lg font-bold text-foreground">
            {t("profile")}
          </h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        <div className="flex flex-col items-center py-4">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <User className="w-10 h-10 text-primary" />
          </div>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              {t("personalInfo")}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fullName")}</Label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t("fullName")}
              />
            </div>

            <div className="space-y-2">
              <Label>{t("phone")}</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>

            <div className="space-y-2">
              <Label>{t("department")}</Label>
              <Input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder={t("department")}
              />
            </div>

            <Button
              onClick={handleSave}
              disabled={loading}
              className="w-full gap-2"
            >
              <Save className="w-4 h-4" />
              {loading ? t("saving") || "Saving..." : t("save")}
            </Button>
          </CardContent>
        </Card>

        <Button
          variant="outline"
          onClick={signOut}
          className="w-full gap-2 text-destructive border-destructive/20 hover:bg-destructive/5"
        >
          <LogOut className="w-4 h-4" />
          {t("logout")}
        </Button>
      </main>

      <BottomNav />
    </div>
  );
};

export default Profile;