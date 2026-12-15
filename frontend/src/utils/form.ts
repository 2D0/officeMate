export async function fieldsOf(request: Request) {
  return Object.fromEntries(await request.formData());
}

export function searchOf(request: Request) {
  return Object.fromEntries(new URL(request.url).searchParams);
}
