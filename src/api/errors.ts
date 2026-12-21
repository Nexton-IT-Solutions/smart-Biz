// the body the backend sends with every error
interface ErrorBody {
  message?: string;
  fieldErrors?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export async function readApiError(res: Response, fallback: string) {
  try {
    const body: ErrorBody = await res.json();
    return new ApiError(res.status, body.message || fallback, body.fieldErrors);
  } catch {
    return new ApiError(res.status, fallback);
  }
}
