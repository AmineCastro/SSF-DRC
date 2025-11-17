import React from 'react';
import { Edit, Trash2, Lock, Eye, ArrowUpDown, Search, Plus, Filter, MoreHorizontal, Unlock } from 'lucide-react';
import { Role } from '../types';

interface Column {
  key: string;
  label: string;
  render?: (value: any, row: any) => React.ReactNode;
}

interface TableProps {
  columns: Column[];
  data: any[];
  title?: string;
  onAdd?: () => void;
  onEdit?: (item: any) => void;
  onDelete?: (item: any) => void;
  onCloseCampaign?: (item: any) => void; 
  userRole: Role;
}

const Table: React.FC<TableProps> = ({ columns, data, title, onAdd, onEdit, onDelete, onCloseCampaign, userRole }) => {
  
  // Logic for permissions
  const canEdit = userRole === Role.ADMIN || userRole === Role.VALIDATOR;
  const canDelete = userRole === Role.ADMIN;
  const canCloseCampaign = userRole === Role.ADMIN; // STRICTLY ADMIN ONLY

  return (
    <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-slate-200 flex flex-col h-full overflow-hidden animate-fade-in">
      
      {/* Toolbar */}
      <div className="p-6 border-b border-slate-100 flex flex-wrap justify-between items-center gap-4 bg-white">
        <div className="flex items-center gap-4">
            {title && <h3 className="font-black text-slate-900 text-lg tracking-tight">{title}</h3>}
            
            {/* Action Buttons only for authorized roles */}
            {canEdit && onAdd && (
              <div className="flex bg-slate-50 p-1 rounded-xl gap-1 border border-slate-200">
                  <button 
                    onClick={onAdd}
                    className="px-4 py-2 bg-white shadow-sm rounded-lg text-xs font-bold text-emerald-700 flex items-center gap-2 hover:shadow-md transition-all border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50"
                  >
                      <Plus size={14} strokeWidth={3} /> Ajouter
                  </button>
              </div>
            )}
        </div>
        
        <div className="flex gap-3">
            <div className="relative group">
                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
                <input 
                    type="text" 
                    placeholder="Rechercher..." 
                    className="pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 font-semibold placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 w-72 transition-all shadow-sm focus:shadow-md"
                />
            </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto flex-1 bg-white">
        <table className="w-full">
          <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="px-6 py-4 text-left text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                  <div className="flex items-center gap-2 cursor-pointer hover:text-emerald-800 group transition-colors">
                    {col.label}
                    <ArrowUpDown size={12} className="opacity-40 group-hover:opacity-100 text-emerald-600" />
                  </div>
                </th>
              ))}
              <th className="px-6 py-4 text-right text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((row, idx) => (
              <tr key={row.id || idx} className="hover:bg-emerald-50/30 transition-colors group">
                {columns.map((col) => (
                  <td key={`${row.id}-${col.key}`} className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-700 group-hover:text-slate-900">
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    
                    {/* Specific Campaign Action: Close - ONLY ADMIN */}
                    {onCloseCampaign && row.status === 'Active' && canCloseCampaign && (
                        <button 
                            onClick={() => onCloseCampaign(row)}
                            title="Clôturer la Campagne"
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 hover:border-amber-300 rounded-lg transition-all shadow-sm mr-2"
                        >
                            <Lock size={14} strokeWidth={2.5} />
                            <span>Clôturer</span>
                        </button>
                    )}

                    {canEdit && onEdit && (
                      <button 
                        onClick={() => onEdit(row)}
                        title="Modifier"
                        className="p-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-all border border-emerald-100"
                      >
                          <Edit size={16} strokeWidth={2.5} />
                      </button>
                    )}

                    {canDelete && onDelete && (
                      <button 
                        onClick={() => onDelete(row)}
                        title="Supprimer"
                        className="p-2 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-all border border-rose-100"
                      >
                          <Trash2 size={16} strokeWidth={2.5} />
                      </button>
                    )}

                    {/* View Only button for Observers or when other actions are unavailable */}
                    {!canEdit && !canDelete && !canCloseCampaign && (
                        <button className="p-2 text-slate-400 bg-slate-50 rounded-lg cursor-not-allowed">
                            <Eye size={16} />
                        </button>
                    )}

                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

       {/* Footer/Pagination */}
       <div className="p-4 border-t border-slate-100 flex justify-between items-center text-xs font-medium text-slate-500 bg-white">
           <span className="bg-slate-50 text-slate-600 px-3 py-1 rounded-lg border border-slate-200">Total: <span className="text-slate-900 font-bold">{data.length}</span> enregistrements</span>
           <div className="flex gap-2 items-center bg-white p-1 rounded-xl shadow-sm border border-slate-200">
                <button className="px-3 py-1.5 border border-transparent hover:border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 text-slate-700 font-semibold">Précédent</button>
                <div className="h-4 w-px bg-slate-200"></div>
                <button className="px-3 py-1.5 bg-slate-800 text-white rounded-lg shadow-md shadow-slate-300 font-bold">1</button>
                <button className="px-3 py-1.5 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors font-semibold">2</button>
                <div className="h-4 w-px bg-slate-200"></div>
                <button className="px-3 py-1.5 border border-transparent hover:border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700 font-semibold">Suivant</button>
           </div>
       </div>
    </div>
  );
};

export default Table;