"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Image as ImageIcon, Trash2, Loader2, Copy } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AdminMedia() {
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMedia = async () => {
    setLoading(true);
    const { data, error } = await supabase.storage.from('product-images').list('', {
      limit: 100,
      offset: 0,
      sortBy: { column: 'created_at', order: 'desc' },
    });

    if (error) {
      console.error("Failed to fetch media", error);
    } else {
      // Filter out the hidden placeholder '.emptyFolderPlaceholder' if any
      const validFiles = data?.filter(f => f.name !== '.emptyFolderPlaceholder') || [];
      
      const filesWithUrls = validFiles.map(file => {
        const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(file.name);
        return { ...file, publicUrl };
      });
      setFiles(filesWithUrls);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setUploading(true);
    const filesToUpload = Array.from(e.target.files);
    
    for (const file of filesToUpload) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      
      const { error } = await supabase.storage.from('product-images').upload(fileName, file);
      if (error) {
        alert("Failed to upload " + file.name + ": " + error.message);
      }
    }
    
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    fetchMedia();
  };

  const handleDelete = async (fileName: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return;
    
    const { error } = await supabase.storage.from('product-images').remove([fileName]);
    if (error) {
      alert("Failed to delete image: " + error.message);
    } else {
      setFiles(files.filter(f => f.name !== fileName));
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    alert("URL copied to clipboard!");
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Media Library</h1>
        
        <input 
          type="file" 
          multiple 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
        />
        <Button variant="primary" className="gap-2" onClick={handleUploadClick} disabled={uploading}>
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} 
          {uploading ? "Uploading..." : "Upload Files"}
        </Button>
      </div>

      <div className="rounded-xl border border-muted bg-background p-6 shadow-sm min-h-[60vh]">
        {loading ? (
          <div className="flex h-full items-center justify-center pt-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted" />
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-20 text-muted">
            <ImageIcon className="h-16 w-16 mb-4 opacity-20" />
            <p>No media files found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {files.map((file) => (
              <div key={file.name} className="group relative aspect-square rounded-xl bg-secondary border border-muted overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={file.publicUrl} alt={file.name} className="w-full h-full object-cover" />
                
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-200">
                  <p className="text-white text-xs truncate mb-2">{file.name}</p>
                  <div className="flex justify-between gap-2">
                    <Button size="sm" variant="outline" className="h-7 px-2 flex-1 bg-white/10 text-white border-white/20 hover:bg-white/20" onClick={() => copyToClipboard(file.publicUrl)}>
                      <Copy className="h-3 w-3 mr-1" /> Copy URL
                    </Button>
                    <Button size="sm" variant="destructive" className="h-7 px-2" onClick={() => handleDelete(file.name)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
