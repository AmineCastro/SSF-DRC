
import React, { useState, useEffect, useMemo } from 'react';
import { X, Save } from 'lucide-react';
import { FormField } from '../types';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  title: string;
  fields: FormField[];
  initialData?: any;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, onSubmit, title, fields, initialData }) => {
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData || {});
    }
  }, [isOpen, initialData]);

  // Group fields by section to render fieldsets
  const groupedFields = useMemo(() => {
    const groups: { name: string; fields: FormField[] }[] = [];
    const sectionMap = new Map<string, FormField[]>();
    
    // Maintain order
    fields.forEach(field => {
      const section = field.section || 'default';
      if (!sectionMap.has(section)) {
        sectionMap.set(section, []);
        groups.push({ name: section, fields: sectionMap.get(section)! });
      }
      sectionMap.get(section)!.push(field);
    });
    
    return groups;
  }, [fields]);

  if (!isOpen) return null;

  const handleChange = (key: string, value: string) => {
    setFormData({ ...formData, [key]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const renderField = (field: FormField) => (
    <div key={field.key} className={`flex flex-col gap-1.5 ${field.type === 'textarea' ? 'col-span-full' : ''}`}>
      <label className="text-xs font-bold text-slate-600 uppercase tracking-wide flex justify-between">
        <span>{field.label} {field.required && <span className="text-rose-500">*</span>}</span>
      </label>
      
      {field.type === 'select' ? (
        <select
          required={field.required}
          value={formData[field.key] || ''}
          onChange={(e) => handleChange(field.key, e.target.value)}
          className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all font-semibold text-slate-700"
        >
          <option value="">Sélectionner...</option>
          {field.options?.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
         <textarea
          required={field.required}
          value={formData[field.key] || ''}
          onChange={(e) => handleChange(field.key, e.target.value)}
          rows={3}
          className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all font-semibold text-slate-700 placeholder-slate-400 resize-none"
          placeholder={field.label}
         />
      ) : (
        <input
          type={field.type}
          required={field.required}
          value={formData[field.key] || ''}
          onChange={(e) => handleChange(field.key, e.target.value)}
          className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all font-semibold text-slate-700 placeholder-slate-400"
          placeholder={field.label}
        />
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="text-lg font-black text-slate-800 tracking-tight">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 custom-scrollbar bg-white space-y-6">
          {groupedFields.map((group) => (
            <React.Fragment key={group.name}>
              {group.name !== 'default' ? (
                <fieldset className="border border-slate-200 rounded-xl p-5 relative mt-2">
                   <legend className="text-sm font-black text-emerald-800 uppercase tracking-wider px-2 bg-white absolute -top-3 left-3">
                      {group.name}
                   </legend>
                   <div className="grid grid-cols-1 gap-5 mt-1">
                      {group.fields.map(renderField)}
                   </div>
                </fieldset>
              ) : (
                 <div className="grid grid-cols-1 gap-5">
                    {group.fields.map(renderField)}
                 </div>
              )}
            </React.Fragment>
          ))}
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
          <button 
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-500 hover:bg-rose-600 transition-colors shadow-sm flex items-center gap-2"
          >
            <X size={16} strokeWidth={3} /> Annuler
          </button>
          <button 
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-[#2c7abc] hover:bg-[#236399] transition-colors shadow-lg shadow-blue-200 flex items-center gap-2"
          >
            <Save size={16} strokeWidth={3} /> Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
