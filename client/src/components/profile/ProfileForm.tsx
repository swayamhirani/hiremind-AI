import { useState } from "react";
import { Loader2, Mail, Save, User } from "lucide-react";
import { authAPI } from "@/api/client";
import { useAuth } from "@/contexts/AuthContext";
import { SectionTitle } from "@/components/ui/Premium";
import toast from "react-hot-toast";

export default function ProfileForm() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const saveProfile = async () => {
    if (!name.trim()) return toast.error("Name cannot be empty");
    setSaving(true);
    try {
      await authAPI.updateProfile({ name });
      await refreshUser();
      toast.success("Profile updated");
    } catch {
      toast.error("Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <SectionTitle title="Account information" description="Keep your profile accurate for reports and coaching context." />
      <div className="grid gap-5 md:grid-cols-2">
        <label className="form-field">
          <span className="form-label">Display name</span>
          <span className="input-icon-wrap">
            <User size={18} className="input-icon" />
            <input value={name} onChange={(event) => setName(event.target.value)} className="input-field h-12 pl-12" />
          </span>
        </label>
        <label className="form-field">
          <span className="form-label">Email address</span>
          <span className="input-icon-wrap">
            <Mail size={18} className="input-icon" />
            <input value={user.email} disabled className="input-field h-12 cursor-not-allowed pl-12 opacity-80" />
          </span>
        </label>
      </div>
      <button type="button" onClick={saveProfile} disabled={saving} className="btn-primary mt-6">
        {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} Save Changes
      </button>
    </div>
  );
}
