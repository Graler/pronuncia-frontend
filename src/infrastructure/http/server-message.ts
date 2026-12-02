/** Mensagem do corpo de erro da API ({ error: { message } }), quando houver. */
export async function serverMessage(response: Response): Promise<string | null> {
  try {
    const body = (await response.json()) as { error?: { message?: unknown } };
    return typeof body.error?.message === 'string' ? body.error.message : null;
  } catch {
    return null;
  }
}

/** Forma certa sugerida no corpo de erro da API ({ error: { suggestion } }), quando houver. */
export async function serverSuggestion(response: Response): Promise<string | null> {
  try {
    const body = (await response.json()) as { error?: { suggestion?: unknown } };
    return typeof body.error?.suggestion === 'string' ? body.error.suggestion : null;
  } catch {
    return null;
  }
}
