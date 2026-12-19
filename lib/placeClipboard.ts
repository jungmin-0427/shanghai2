export const ADDRESS_COPY_ERROR = "복사하지 못했어요. 이 화면을 보여주거나 텍스트를 길게 눌러 복사해 주세요.";

export async function copyPlaceText(text: string) {
  if (process.env.NEXT_PUBLIC_TOSS_BUILD === "1") {
    const { Clipboard } = await import("@apps-in-toss/web-framework");
    await Clipboard.setText(text);
    return;
  }
  await navigator.clipboard.writeText(text);
}
