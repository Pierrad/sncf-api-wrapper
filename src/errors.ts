export class SncfApiError extends Error {
  readonly name = "SncfApiError"

  constructor(message: string, readonly status: number, readonly id?: string) {
    super(message)
  }
}

type ErrorBody = { error?: { id?: string, message?: string }, message?: string }

// Navitia answers some errors (no_solution) with HTTP 200, so the body is checked too
export async function readJson<T>(res: { ok: boolean, status: number, statusText: string, json(): Promise<unknown> }): Promise<T> {
  const body = await res.json() as T & ErrorBody
  if (!res.ok || body.error) {
    throw new SncfApiError(body.error?.message ?? body.message ?? res.statusText, res.status, body.error?.id)
  }
  return body
}
