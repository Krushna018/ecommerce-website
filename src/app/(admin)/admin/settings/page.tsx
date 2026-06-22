"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Upload, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    store_name: "STORE.",
    store_tagline: "Premium Essentials for Everyday Living",
    support_email: "support@store.com",
    phone_number: "+1 (555) 123-4567",
    business_address: "123 Commerce St, New York, NY 10001",
    instagram_url: "https://instagram.com/store",
    twitter_url: "https://twitter.com/store",
    facebook_url: "",
    tiktok_url: ""
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchSettings() {
      const { data } = await supabase
        .from('store_settings')
        .select('*')
        .eq('id', 'global')
        .single();
        
      if (data) {
        setSettings({
          store_name: data.store_name || "STORE.",
          store_tagline: data.store_tagline || "",
          support_email: data.support_email || "",
          phone_number: data.phone_number || "",
          business_address: data.business_address || "",
          instagram_url: data.instagram_url || "",
          twitter_url: data.twitter_url || "",
          facebook_url: data.facebook_url || "",
          tiktok_url: data.tiktok_url || ""
        });
      }
      setLoading(false);
    }
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('store_settings')
        .upsert({
          id: 'global',
          ...settings,
          updated_at: new Date().toISOString()
        });
        
      if (error) throw error;
      alert("Settings saved successfully!");
    } catch (err: any) {
      alert("Failed to save settings: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-12 flex justify-center text-muted"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="flex flex-col gap-8 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Site Settings</h1>
        <Button variant="primary" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="grid gap-8">
        {/* General Settings */}
        <div className="rounded-xl border border-muted bg-background shadow-sm overflow-hidden">
          <div className="p-6 border-b border-muted">
            <h2 className="font-bold text-lg">General Information</h2>
            <p className="text-sm text-muted mt-1">Configure your store's basic details.</p>
          </div>
          <div className="p-6 flex flex-col gap-6">
            <Input 
              label="Store Name" 
              value={settings.store_name} 
              onChange={(e) => setSettings({...settings, store_name: e.target.value})} 
            />
            <Input 
              label="Tagline" 
              value={settings.store_tagline} 
              onChange={(e) => setSettings({...settings, store_tagline: e.target.value})} 
            />
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">Store Logo</label>
              <div className="flex items-center gap-6">
                <div className="h-20 w-20 rounded bg-secondary flex items-center justify-center font-serif text-xl font-bold border border-muted">
                  {settings.store_name?.charAt(0) || "S"}
                </div>
                <Button variant="outline" className="gap-2"><Upload className="h-4 w-4" /> Upload New Logo (Coming Soon)</Button>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="rounded-xl border border-muted bg-background shadow-sm overflow-hidden">
          <div className="p-6 border-b border-muted">
            <h2 className="font-bold text-lg">Contact Information</h2>
            <p className="text-sm text-muted mt-1">How customers can reach you.</p>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="Support Email" 
              type="email" 
              value={settings.support_email} 
              onChange={(e) => setSettings({...settings, support_email: e.target.value})} 
            />
            <Input 
              label="Phone Number" 
              type="tel" 
              value={settings.phone_number} 
              onChange={(e) => setSettings({...settings, phone_number: e.target.value})} 
            />
            <div className="md:col-span-2">
              <Input 
                label="Business Address" 
                value={settings.business_address} 
                onChange={(e) => setSettings({...settings, business_address: e.target.value})} 
              />
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="rounded-xl border border-muted bg-background shadow-sm overflow-hidden">
          <div className="p-6 border-b border-muted">
            <h2 className="font-bold text-lg">Social Links</h2>
            <p className="text-sm text-muted mt-1">Connect your social media accounts.</p>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="Instagram URL" 
              value={settings.instagram_url} 
              onChange={(e) => setSettings({...settings, instagram_url: e.target.value})} 
            />
            <Input 
              label="Twitter URL" 
              value={settings.twitter_url} 
              onChange={(e) => setSettings({...settings, twitter_url: e.target.value})} 
            />
            <Input 
              label="Facebook URL" 
              value={settings.facebook_url} 
              onChange={(e) => setSettings({...settings, facebook_url: e.target.value})} 
            />
            <Input 
              label="TikTok URL" 
              value={settings.tiktok_url} 
              onChange={(e) => setSettings({...settings, tiktok_url: e.target.value})} 
            />
          </div>
        </div>

      </div>
    </div>
  )
}
