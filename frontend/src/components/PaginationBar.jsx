import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export default function PaginationBar({
    currentPage,
    totalItems,
    pageSize,
    onPageChange,
    onPageSizeChange,
}) {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(totalItems, currentPage * pageSize);

    return (
        <div className="bg-white border-2 border-slate-300/90 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                    <span className="text-slate-600 font-medium">Mostrar</span>
                    <select
                        value={pageSize}
                        onChange={(e) => {
                            onPageSizeChange(Number(e.target.value));
                            onPageChange(1);
                        }}
                        className="px-2.5 py-1.5 bg-[#F4F8FD] border-2 border-blue-200 rounded-lg font-bold text-[#0B192C] focus:outline-none focus:border-[#1D4ED8] cursor-pointer"
                    >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                    <span className="text-slate-600 font-medium">registros por página</span>
                </div>

                <span className="text-slate-400 hidden sm:inline">|</span>

                <div className="text-slate-700 font-medium">
                    Mostrando <strong className="text-[#0B192C] font-mono">{startItem}</strong> a{' '}
                    <strong className="text-[#0B192C] font-mono">{endItem}</strong> de{' '}
                    <strong className="text-[#1D4ED8] font-mono">{totalItems}</strong> registros
                </div>
            </div>

            <div className="flex items-center gap-1.5">
                <button
                    onClick={() => onPageChange(1)}
                    disabled={currentPage <= 1}
                    className="p-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-[#EEF4FB] disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
                    title="Primera página"
                >
                    <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-[#EEF4FB] disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer flex items-center gap-1"
                >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Anterior
                </button>

                <div className="px-3 py-1.5 rounded-lg bg-[#0B192C] text-white font-mono font-bold">
                    Página {currentPage} de {totalPages}
                </div>

                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-[#EEF4FB] disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer flex items-center gap-1"
                >
                    Siguiente
                    <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                    onClick={() => onPageChange(totalPages)}
                    disabled={currentPage >= totalPages}
                    className="p-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-[#EEF4FB] disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition-all cursor-pointer"
                    title="Última página"
                >
                    <ChevronsRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}