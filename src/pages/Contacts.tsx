import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import BottomNav from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Users } from "lucide-react";

// 🌐 ADD THIS
import { useTranslation } from "react-i18next";

interface Contact {
  id: string;
  name: string | null;
  phone: string | null;
  user_id: string | null;
}

const MAX_CONTACTS = 10;

const Contacts = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation(); // 🌐

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const fetchContacts = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("contacts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    if (error) {
      console.error(error);
      return;
    }

    if (data) setContacts(data);
  };

  useEffect(() => {
    fetchContacts();
  }, [user]);

  const openAdd = () => {
    setEditing(null);
    setName("");
    setPhone("");
    setDialogOpen(true);
  };

  const openEdit = (contact: Contact) => {
    setEditing(contact);
    setName(contact.name ?? "");
    setPhone(contact.phone ?? "");
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!user || !name.trim() || !phone.trim()) return;

    if (editing) {
      const { error } = await supabase
        .from("contacts")
        .update({
          name: name.trim(),
          phone: phone.trim(),
        })
        .eq("id", editing.id);

      if (error) {
        toast({
          title: t("error") || "Error",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      toast({ title: t("contactUpdated") || "Contact Updated" });
    } else {
      if (contacts.length >= MAX_CONTACTS) {
        toast({
          title: t("limitReached") || "Limit Reached",
          description:
            t("maxContacts") || `Maximum ${MAX_CONTACTS} contacts allowed.`,
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase.from("contacts").insert({
        user_id: user.id,
        name: name.trim(),
        phone: phone.trim(),
      });

      if (error) {
        toast({
          title: t("error") || "Error",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      toast({ title: t("contactAdded") || "Contact Added" });
    }

    setDialogOpen(false);
    fetchContacts();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from("contacts")
      .delete()
      .eq("id", id);

    if (error) {
      toast({
        title: t("error") || "Error",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({ title: t("contactDeleted") || "Contact Deleted" });
    fetchContacts();
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-card border-b border-border/50 px-4 py-4">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <h1 className="text-lg font-bold text-foreground">
            {t("emergencyContacts")}
          </h1>

          <span className="text-xs text-muted-foreground">
            {contacts.length}/{MAX_CONTACTS}
          </span>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-4 space-y-3">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className="p-4 rounded-xl bg-card border border-border/50 flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>

            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">
                {contact.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {contact.phone}
              </p>
            </div>

            <div className="flex gap-1">
              <button
                onClick={() => openEdit(contact)}
                className="p-2 rounded-lg hover:bg-accent"
              >
                <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
              </button>

              <button
                onClick={() => handleDelete(contact.id)}
                className="p-2 rounded-lg hover:bg-destructive/10"
              >
                <Trash2 className="w-3.5 h-3.5 text-destructive" />
              </button>
            </div>
          </div>
        ))}

        {contacts.length < MAX_CONTACTS && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                onClick={openAdd}
                className="w-full gap-2 border-dashed"
              >
                <Plus className="w-4 h-4" />
                {t("addContact")}
              </Button>
            </DialogTrigger>

            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>
                  {editing
                    ? t("editContact") || "Edit Contact"
                    : t("addContact")}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label>{t("fullName")}</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("contactName") || "Contact name"}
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

                <Button onClick={handleSave} className="w-full">
                  {editing
                    ? t("updateContact") || "Update Contact"
                    : t("addContact")}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </main>

      <BottomNav />
    </div>
  );
};

export default Contacts;