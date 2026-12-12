// helper for the Console so you can send any method easily

async function call(method: string, url: string, body: unknown) {
  const response = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  console.log(response.status, text);
}
