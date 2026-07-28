interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

/**
 * Paginação client-side: a API ainda devolve a lista inteira em cada GET,
 * então a "página" aqui é só um recorte (slice) feito no navegador.
 * Quando o backend ganhar paginação de verdade (page/pageSize na query),
 * é só trocar o slice local por esses parâmetros na chamada da API —
 * a UI deste componente continua igual.
 */
export function Pagination({ page, totalPages, totalItems, pageSize, onPageChange }: PaginationProps) {
  if (totalItems === 0) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <div className="pagination">
      <span className="pagination-info">
        {start}–{end} de {totalItems}
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          className="btn secondary"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          Anterior
        </button>
        <span className="pagination-page">
          Página {page} de {totalPages}
        </span>
        <button
          type="button"
          className="btn secondary"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Próxima
        </button>
      </div>
    </div>
  );
}
