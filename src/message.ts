/** The WhatsApp link that carries a message: filled-in fields first, one per line, then the text. */
export function whatsappLink(chat: string, fields: [string, string][], text: string): string {
  const lines = fields.filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v.trim()}`), url = new URL(chat);
  url.searchParams.set("text", [...lines, "", text.trim()].join("\n"));
  return url.href.replace(/\+/g, "%20");
}
