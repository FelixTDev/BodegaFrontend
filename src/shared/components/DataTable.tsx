import React, { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SearchInput, EmptyState, LoadingState } from "@/shared/ui/ui-components";

export interface Column<T> {
  header: string;
  accessor: (row: T) => React.ReactNode;
  searchableKey?: string; // key of row as string if searchable
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  searchPlaceholder?: string;
  searchKeyExtractor?: (row: T) => string; // Custom string generator for searching
  filterComponent?: React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  pageSize?: number;
}

export function DataTable<T>({
  columns,
  data,
  loading = false,
  searchPlaceholder = "Buscar...",
  searchKeyExtractor,
  filterComponent,
  emptyTitle = "Sin registros",
  emptyDescription = "No se encontraron elementos que coincidan con la búsqueda.",
  pageSize = 10,
}: DataTableProps<T>) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Reset page when search query changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Filter data
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return data;

    const query = searchQuery.toLowerCase();

    return data.filter((row) => {
      if (searchKeyExtractor) {
        return searchKeyExtractor(row).toLowerCase().includes(query);
      }
      
      // Fallback: search across all column text contents or properties
      return Object.values(row as any).some((val) => {
        if (val === null || val === undefined) return false;
        return String(val).toLowerCase().includes(query);
      });
    });
  }, [data, searchQuery, searchKeyExtractor]);

  // Paginate data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredData.slice(startIndex, startIndex + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;

  if (loading) {
    return <LoadingState message="Cargando información..." />;
  }

  return (
    <div className="space-y-4">
      {/* Filters and search header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={searchPlaceholder}
        />
        {filterComponent && (
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {filterComponent}
          </div>
        )}
      </div>

      {/* Table Card container */}
      <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-stone-500 font-semibold tracking-wider uppercase text-[11px]">
                {columns.map((col, idx) => (
                  <th key={idx} className={`px-6 py-4.5 font-semibold ${col.className || ""}`}>
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-150">
              {paginatedData.length > 0 ? (
                paginatedData.map((row, rowIdx) => (
                  <tr
                    key={rowIdx}
                    className="hover:bg-stone-50/50 transition-colors"
                  >
                    {columns.map((col, colIdx) => (
                      <td
                        key={colIdx}
                        className={`px-6 py-4 font-medium text-stone-900 ${col.className || ""}`}
                      >
                        {col.accessor(row)}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="p-0">
                    <EmptyState
                      title={emptyTitle}
                      description={emptyDescription}
                      className="border-none rounded-none min-h-[300px]"
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        {filteredData.length > 0 && (
          <div className="flex items-center justify-between border-t border-stone-200 bg-white px-6 py-4">
            <div className="text-xs font-medium text-stone-500">
              Mostrando{" "}
              <span className="font-semibold text-stone-900">
                {(currentPage - 1) * pageSize + 1}
              </span>{" "}
              a{" "}
              <span className="font-semibold text-stone-900">
                {Math.min(currentPage * pageSize, filteredData.length)}
              </span>{" "}
              de{" "}
              <span className="font-semibold text-stone-900">
                {filteredData.length}
              </span>{" "}
              registros
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-600 outline-none hover:bg-stone-50 hover:text-stone-900 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-stone-600 transition"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              
              <div className="text-xs font-semibold text-stone-700 px-1">
                Pág. {currentPage} de {totalPages}
              </div>

              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-600 outline-none hover:bg-stone-50 hover:text-stone-900 disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-stone-600 transition"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
