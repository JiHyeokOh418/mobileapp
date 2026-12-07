/** 백엔드 공통 목록 응답 (offset/limit 방식) */
export interface Page<T> {
  totalCount: number;
  totalPages: number;
  offset: number;
  limit: number;
  items: T[];
}
