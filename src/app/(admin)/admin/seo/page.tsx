"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function AdminSEO() {
  const [settings, setSettings] = useState({
    meta_title_template: "{Page Title} | Premium Store",
    meta_description: "Discover our premium collection of everyday essentials.",
    ga_tracking_id: "",
    fb_pixel_id: ""
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchSettings() {
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .eq('id', 'global')
        .single();
        
      if (data) {
        setSettings({
          meta_title_template: data.meta_title_template || "",
          meta_description: data.meta_description || "",
          ga_tracking_id: data.ga_tracking_id || "",
          fb_pixel_id: data.fb_pixel_id || ""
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
      alert("SEO settings saved successfully!");
    } catch (err: any) {
      alert("Failed to save SEO settings: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">SEO Management</h1>
        <Button variant="primary" onClick={handleSave} disabled={saving || loading} className="gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="grid gap-8">
        <div className="rounded-xl border border-muted bg-background shadow-sm overflow-hidden">
          <div className="p-6 border-b border-muted flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg flex items-center gap-2"><Search className="h-5 w-5" /> Global SEO Settings</h2>
              <p className="text-sm text-muted mt-1">Configure default templates and tracking IDs.</p>
            </div>
          </div>
          
          {loading ? (
            <div className="p-12 text-center text-muted">Loading settings...</div>
          ) : (
            <div className="p-6 flex flex-col gap-6">
              <Input 
                label="Default Meta Title Template" 
                value={settings.meta_title_template}
                onChange={(e) => setSettings({...settings, meta_title_template: e.target.value})}
                placeholder="{Page Title} | Your Store Name"
              />
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">Default Meta Description</label>
                <textarea 
                  className="w-full min-h-[100px] rounded-md border border-muted bg-background px-4 py-3 text-sm outline-none focus:border-accent"
                  value={settings.meta_description}
                  onChange={(e) => setSettings({...settings, meta_description: e.target.value})}
                  placeholder="Enter a compelling description for search engines..."
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input 
                  label="Google Analytics Tracking ID" 
                  placeholder="e.g. G-XXXXXXXXXX"
                  value={settings.ga_tracking_id}
                  onChange={(e) => setSettings({...settings, ga_tracking_id: e.target.value})}
                />
                <Input 
                  label="Facebook Pixel ID" 
                  placeholder="e.g. 1234567890"
                  value={settings.fb_pixel_id}
                  onChange={(e) => setSettings({...settings, fb_pixel_id: e.target.value})}
                />
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-muted bg-background shadow-sm overflow-hidden">
          <div className="p-6 border-b border-muted">
            <h2 className="font-bold text-lg">Note about changes</h2>
          </div>
          <div className="p-6 text-sm text-muted">
            <p>Changes made here will instantly update the database. However, Next.js caches metadata on the server. If you don't see the changes reflected immediately on the live website, they will appear shortly as the cache revalidates.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
