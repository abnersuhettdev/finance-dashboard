type Response = {
  data: unknown;
  error: string | null;
  ok: boolean;
  message?: string;
  fields?: string[];
};
export function sucessResponse<T extends unknown>(
  data: T,
  message?: string
): Response {
  return {
    data,
    error: null,
    message,
    ok: true,
  };
}

export function errorResponse(
  error: string,
  props?: Partial<{
    message: string;
    fields: string[];
  }>
): Response {
  return {
    data: null,
    error,
    message: props?.message,
    ok: false,
    fields: props?.fields,
  };
}
