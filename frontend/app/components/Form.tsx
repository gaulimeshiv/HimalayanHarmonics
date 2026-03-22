// components/forms/Form.tsx
"use client";

import { useState } from "react";
import { AiOutlineUpload } from "react-icons/ai";
import { Plus, X } from "lucide-react";
import {
  ArtistCatalogItem,
  PastPerformance,
  UpcomingEvent,
  GENRES,
  NEPALI_CITIES,
} from "@/app/types/artist";

export type FormMode = 'catalog' | 'past' | 'upcoming';

// Constants
const PROJECT_TYPES = ["Single", "EP", "Album"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const YEARS = Array.from({ length: 30 }, (_, i) => (new Date().getFullYear() - i).toString());

// Simple field definitions per mode
const fieldDefinitions = {
  catalog: [
    { name: 'coverArt', label: 'Cover Art', type: 'file', required: true },
    { name: 'projectName', label: 'Project Name', type: 'text', required: true },
    { name: 'projectType', label: 'Project Type', type: 'select', options: PROJECT_TYPES, required: true },
    { name: 'releaseYear', label: 'Release Year', type: 'select', options: YEARS, required: true },
    { name: 'youtubeLink', label: 'YouTube Link', type: 'text', required: false, placeholder: 'https://youtube.com/watch?v=...' },
  ],
  past: [
    { name: 'photo', label: 'Performance Poster', type: 'file', required: false },
    { name: 'artistName', label: 'Artist Name', type: 'text', required: true },
    { name: 'city', label: 'City', type: 'select', options: NEPALI_CITIES, required: true },
    { name: 'month', label: 'Month', type: 'select', options: MONTHS, required: true },
    { name: 'year', label: 'Year', type: 'select', options: YEARS, required: true },
    { name: 'genre', label: 'Genre', type: 'select', options: GENRES, required: true },
  ],
  upcoming: [
    { name: 'poster_url', label: 'Event Poster', type: 'file', required: false },
    { name: 'event_title', label: 'Event Title', type: 'text', required: true },
    { name: 'artist_name', label: 'Artist Name', type: 'text', required: true },
    { name: 'city', label: 'City', type: 'select', options: NEPALI_CITIES, required: true },
    { name: 'venue', label: 'Venue', type: 'text', required: true },
    { name: 'genre', label: 'Genre', type: 'select', options: GENRES, required: true },
    { name: 'event_date', label: 'Event Date', type: 'date', required: true },
    { name: 'ticket_price', label: 'Ticket Price', type: 'text', required: false, placeholder: 'e.g., Free, Rs. 500' },
  ],
};

interface FormProps {
  mode: FormMode;
  items: any[];
  onChange: (items: any[]) => void;
  themeColor?: string;
  disabled?: boolean;
}

export default function Form({ mode, items, onChange, themeColor = "#F97316", disabled = false }: FormProps) {
  const [formData, setFormData] = useState<any>(items[0] || {});
  const fields = fieldDefinitions[mode];

  const glowStyle = {
    boxShadow: `0 0 30px ${themeColor}55`,
  };

  const handleChange = (name: string, value: any) => {
    const updated = { ...formData, [name]: value };
    setFormData(updated);
    onChange([updated]);
  };

  const handleFileUpload = (name: string, file: File | null) => {
    if (file) {
      handleChange(name, file);
    }
  };

  const renderField = (field: any) => {
    const value = formData[field.name] || '';
    const baseInputClasses = `w-full p-3 rounded-lg bg-[#10121d] border border-gray-700 focus:outline-none focus:border-orange-600 transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`;

    switch (field.type) {
      case 'select':
        return (
          <div key={field.name}>
            <label className="block mb-2 text-sm text-gray-300">
              {field.label} {field.required && '*'}
            </label>
            <select
              value={value}
              onChange={(e) => handleChange(field.name, e.target.value)}
              className={baseInputClasses}
              style={glowStyle}
              disabled={disabled}
            >
              <option value="">Select {field.label}</option>
              {field.options?.map((opt: string) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        );

      case 'file':
        return (
          <div key={field.name}>
            <label className="block mb-2 text-sm text-gray-300">
              {field.label} {field.required && '*'}
            </label>
            {value ? (
              <div className="space-y-2">
                <div className="relative aspect-[3/4] max-w-40 rounded-lg overflow-hidden border border-gray-700">
                  {value instanceof File ? (
                    <img
                      src={URL.createObjectURL(value)}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={value}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                {!disabled && (
                  <div className="flex gap-2">
                    <label className="flex-1 p-2 bg-[#10121d] rounded-lg border border-gray-700 cursor-pointer flex items-center justify-center gap-2 text-sm hover:border-white/30">
                      <AiOutlineUpload size={14} />
                      Change
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(field.name, e.target.files?.[0] || null)}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleChange(field.name, '')}
                      className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              !disabled && (
                <label className="w-full p-3 bg-[#10121d] rounded-lg border border-gray-700 cursor-pointer flex items-center justify-center gap-2 hover:border-white/30">
                  <AiOutlineUpload size={16} />
                  <span>Upload {field.label}</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(field.name, e.target.files?.[0] || null)}
                  />
                </label>
              )
            )}
          </div>
        );

      case 'date':
        return (
          <div key={field.name}>
            <label className="block mb-2 text-sm text-gray-300">
              {field.label} {field.required && '*'}
            </label>
            <input
              type="date"
              value={value}
              onChange={(e) => handleChange(field.name, e.target.value)}
              className={baseInputClasses}
              style={glowStyle}
              disabled={disabled}
            />
          </div>
        );

      default:
        return (
          <div key={field.name}>
            <label className="block mb-2 text-sm text-gray-300">
              {field.label} {field.required && '*'}
            </label>
            <input
              type="text"
              value={value}
              onChange={(e) => handleChange(field.name, e.target.value)}
              placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
              className={baseInputClasses}
              style={glowStyle}
              disabled={disabled}
            />
          </div>
        );
    }
  };

  return (
    <div className="space-y-4">
      {fields.map(field => renderField(field))}
    </div>
  );
}