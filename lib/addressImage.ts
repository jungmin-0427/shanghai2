import type { Place } from "@/data/places";

export function wrapAddressText(text: string, maxWidth: number, measure: (value: string) => number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const char of text) {
    if (char === "\n" || (line && measure(line + char) > maxWidth)) {
      lines.push(line);
      line = "";
    }
    if (char !== "\n") line += char;
  }
  if (line) lines.push(line);
  return lines;
}

export async function saveAddressImage(place: Place) {
  const address = place.addressZh?.trim();
  if (!address) throw new Error("A Chinese address is required");

  const canvas = document.createElement("canvas");
  canvas.lang = "zh-Hans";
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");
  const width = 960;
  const padding = 64;
  const fontFamily = '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  const nameFont = `bold 58px ${fontFamily}`;
  const addressFont = `42px ${fontFamily}`;
  const maxWidth = width - padding * 2;
  const measure = (text: string) => context.measureText(text).width;
  context.font = nameFont;
  const nameLines = wrapAddressText(place.nameZh, maxWidth, measure);
  context.font = addressFont;
  const addressLines = wrapAddressText(address, maxWidth, measure);

  canvas.width = width;
  canvas.height = padding * 2 + 96 + nameLines.length * 78 + addressLines.length * 60;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.textBaseline = "top";
  context.fillStyle = "#a61e17";
  context.font = `bold 34px ${fontFamily}`;
  context.fillText("请带我到这里", padding, padding);
  context.fillStyle = "#161616";
  context.font = nameFont;
  nameLines.forEach((line, index) => context.fillText(line, padding, padding + 73 + index * 78));
  context.font = addressFont;
  addressLines.forEach((line, index) =>
    context.fillText(line, padding, padding + 96 + nameLines.length * 78 + index * 60));

  const image = canvas.toDataURL("image/png");
  const fileName = `shanghaikok-${place.id}.png`;
  if (process.env.NEXT_PUBLIC_TOSS_BUILD === "1") {
    const { File } = await import("@apps-in-toss/web-framework");
    if (!File.saveBase64.isSupported()) throw new Error("File saving is unavailable");
    await File.saveBase64({ data: image.slice("data:image/png;base64,".length), fileName, mimeType: "image/png" });
    return;
  }
  const link = document.createElement("a");
  link.href = image;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
}
