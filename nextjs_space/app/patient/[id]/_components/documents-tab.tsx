"use client";

import { useState, useRef } from "react";
import { useI18n } from "@/lib/i18n";
import { FolderOpen, Upload, FileText, Image, File, Trash2, Download, Eye, Calendar } from "lucide-react";

interface Document {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  cloudStoragePath: string;
  isPublic: boolean;
  description: string | null;
  uploadedAt: string;
}

interface DocumentsTabProps {
  patient: {
    id: string;
    documents: Document[];
  };
  onUpdate: () => void;
}

export function DocumentsTab({ patient, onUpdate }: DocumentsTabProps) {
  const { t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        await uploadFile(file);
      }
      onUpdate?.();
    } catch (error) {
      console.error("Error uploading files:", error);
    } finally {
      setUploading(false);
    }
  };

  const uploadFile = async (file: File) => {
    // Get presigned URL
    const presignedRes = await fetch("/api/upload/presigned", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: file.name,
        contentType: file.type,
        isPublic: false,
      }),
    });

    if (!presignedRes.ok) throw new Error("Failed to get presigned URL");

    const { uploadUrl, cloudStoragePath } = await presignedRes.json();

    // Check if content-disposition is in signed headers
    const url = new URL(uploadUrl);
    const signedHeaders = url.searchParams.get("X-Amz-SignedHeaders") ?? "";
    const includesContentDisposition = signedHeaders.includes("content-disposition");

    // Upload to S3
    const headers: Record<string, string> = {
      "Content-Type": file.type,
    };
    if (includesContentDisposition) {
      headers["Content-Disposition"] = "attachment";
    }

    const uploadRes = await fetch(uploadUrl, {
      method: "PUT",
      headers,
      body: file,
    });

    if (!uploadRes.ok) throw new Error("Failed to upload file");

    // Save document record
    const saveRes = await fetch(`/api/patients/${patient?.id}/documents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        cloudStoragePath,
        isPublic: false,
      }),
    });

    if (!saveRes.ok) throw new Error("Failed to save document record");
  };

  const handleDelete = async (docId: string) => {
    if (!confirm(t("confirmDelete"))) return;

    try {
      const res = await fetch(`/api/patients/${patient?.id}/documents/${docId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        onUpdate?.();
      }
    } catch (error) {
      console.error("Error deleting document:", error);
    }
  };

  const handleDownload = async (doc: Document) => {
    try {
      const res = await fetch(`/api/patients/${patient?.id}/documents/${doc.id}/download`);
      if (!res.ok) throw new Error("Failed to get download URL");

      const { url } = await res.json();
      const link = document.createElement("a");
      link.href = url;
      link.download = doc.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error downloading document:", error);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString();
    } catch {
      return dateStr;
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType?.startsWith("image/")) return Image;
    if (fileType === "application/pdf") return FileText;
    return File;
  };

  const documents = patient?.documents ?? [];

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
            <FolderOpen className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-800">{t("documents")}</h2>
            <p className="text-sm text-slate-500">{documents.length} files</p>
          </div>
        </div>

        {/* Upload Area */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef?.current?.click?.()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
            dragOver
              ? "border-teal-500 bg-teal-50"
              : "border-slate-200 hover:border-teal-400 hover:bg-slate-50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={(e) => handleFileSelect(e.target.files)}
            className="hidden"
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
          />
          <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">
            {uploading ? t("uploading") : t("dragDrop")}
          </p>
          <p className="text-sm text-slate-400 mt-1">{t("supportedFormats")}</p>
        </div>

        {/* Document List */}
        {documents.length === 0 ? (
          <div className="text-center py-12">
            <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">{t("noDocuments")}</p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {documents.map((doc) => {
              const FileIcon = getFileIcon(doc.fileType);
              return (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors animate-fadeIn"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                      <FileIcon className="w-5 h-5 text-slate-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-700 truncate">{doc.fileName}</p>
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span>{formatFileSize(doc.fileSize)}</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(doc.uploadedAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDownload(doc)}
                      className="p-2 hover:bg-white rounded-lg transition-colors"
                      title={t("download")}
                    >
                      <Download className="w-4 h-4 text-teal-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      title={t("delete")}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
