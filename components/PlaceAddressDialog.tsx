"use client";

import { useEffect, useRef } from "react";
import { Copy, X } from "lucide-react";
import type { Place } from "@/data/places";

interface Props {
  place: Place;
  notice?: string;
  status?: string;
  onCopy: () => void;
  onClose: () => void;
}

export default function PlaceAddressDialog({ place, notice, status, onCopy, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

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
    </dialog>
  );
}
