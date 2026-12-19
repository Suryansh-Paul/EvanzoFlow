// Spring `Page<T>` or a bare array -> one shape.
export function toPage(data) {
  if (Array.isArray(data)) return { content: data, totalPages: 1, totalElements: data.length, number: 0, last: true };
  const content = Array.isArray(data?.content) ? data.content : [];
  return {
    content,
    totalPages: data?.totalPages ?? 1,
    totalElements: data?.totalElements ?? content.length,
    number: data?.number ?? 0,
    last: data?.last ?? true,
  };
}
