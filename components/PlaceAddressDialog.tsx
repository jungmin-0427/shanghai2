"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Download, X } from "lucide-react";
import type { Place } from "@/data/places";
import { saveAddressImage } from "@/lib/addressImage";

interface Props {
  place: Place;
  notice?: string;
  status?: string;
  onCopy: () => void;
  onClose: () => void;
}

export default function PlaceAddressDialog({ place, notice, status, onCopy, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [saving, setSaving] = useState(false);
  const [imageStatus, setImageStatus] = useState("");

  async function saveImage() {
    setSaving(true);
    setImageStatus("");
    try {
      await saveAddressImage(place);
      setImageStatus("기기의 저장 메뉴 또는 다운로드에서 이미지 파일을 확인해 주세요.");
    } catch {
      setImageStatus("이미지를 저장하지 못했어요. 이 화면에서 주소를 보여주거나 복사할 수 있어요.");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="기사님께 보여주기"
      onClose={onClose}
      onClick={(e) => e.stopPropagation()}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-black/50"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-base font-semibold">기사님께 보여주기</h2>
        <button
          type="button"
          aria-label="닫기"
          onClick={() => dialogRef.current?.close()}
          className="rounded-full bg-gray-100 p-2.5 hover:bg-gray-200"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      {notice && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{notice}</p>}
      <div lang="zh-Hans" className="select-text break-words rounded-2xl bg-stone-50 p-4">
        <p className="text-sm font-medium text-gray-600">请带我到这里</p>
        <p className="mt-2 text-2xl font-bold leading-snug sm:text-3xl">{place.nameZh}</p>
        {place.addressZh && <p className="mt-3 text-xl leading-snug sm:text-2xl">{place.addressZh.trim()}</p>}
      </div>
      <button
        type="button"
        onClick={onCopy}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
      >
        <Copy className="size-4" aria-hidden="true" />
        장소명·주소 복사
      </button>
      {status && <p role="status" className="mt-3 text-sm text-gray-700">{status}</p>}
      {place.category === "hotel" && place.addressZh?.trim() && (
        <button
          type="button"
          disabled={saving}
          onClick={() => void saveImage()}
          className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-50"
        >
          <Download className="size-4" aria-hidden="true" />
          {saving ? "이미지 만드는 중…" : "주소 이미지 저장"}
        </button>
      )}
      {imageStatus && <p role="status" className="mt-3 text-sm text-gray-700">{imageStatus}</p>}
    </dialog>
  );
}
