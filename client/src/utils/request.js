async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

// Errors carry the server's own message, and `status` when the server replied.
export async function request(url, { method, body, signal } = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...(method && { method }),
      ...(body && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("The server could not be reached.", { cause: error });
  }
  const data = await readJson(response);
  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (HTTP ${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}
