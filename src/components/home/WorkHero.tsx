"use client";

import { useRef, useState } from "react";
import { InteractiveFolderGallery } from "@/components/ui/interactive-folder-gallery";
import { ebooks, type Ebook } from "@/data/ebooks";
import { BuyButton } from "@/components/shop/BuyButton";
import { productById } from "@/data/products";

export function WorkHero() {
  const reader = useRef<HTMLDialogElement>(null);
  const readerPage = useRef<HTMLDivElement>(null);
  const [book, setBook] = useState<Ebook>();
  const [page, setPage] = useState(0);

  function openBook(id: string | number) {
    const selected = ebooks.find((entry) => entry.id === id);
    if (!selected?.pages.length) return;
    setBook(selected);
    setPage(0);
    reader.current?.showModal();
  }

  function showPage(index: number) {
    setPage(index);
    if (readerPage.current) readerPage.current.scrollTop = 0;
  }

  return (
    <section id="selected-designs" className="border-y border-white/10 bg-background text-foreground">
      <h2 className="border-b border-white/10 py-5 text-center text-[clamp(2.5rem,8vw,7.5rem)] font-semibold uppercase leading-none tracking-[-0.04em]">
        Ebook Guides
      </h2>
      <div className="container-custom">
        <InteractiveFolderGallery
          photos={ebooks.map((entry) => ({ id: entry.id, image: entry.cover, alt: entry.title }))}
          folderName="Ebook Collection"
          dragHintText="Select an ebook to preview · Drag a cover down to close"
          emptyMessage="Ebook guides are coming soon."
          onPhotoSelect={openBook}
          className="py-8 lg:py-12"
        />
      </div>
      <dialog ref={reader} aria-label={book?.title ?? "Ebook preview"} className="m-auto max-h-[90dvh] w-[min(94vw,52rem)] overflow-hidden rounded-xl border border-border bg-card p-4 text-foreground backdrop:bg-black/80 sm:p-6">
        <header className="mb-4 flex items-center justify-between gap-4">
          <h3 className="font-semibold">{book?.title}</h3>
          <div className="flex items-center gap-2">
            {book && productById(book.id) && <BuyButton product={productById(book.id)!} />}
            <form method="dialog"><button className="rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-white/5">Close</button></form>
          </div>
        </header>
        {book && (
          <>
            <div ref={readerPage} tabIndex={0} aria-label="Preview page" className="max-h-[58dvh] overflow-auto rounded bg-white">
              <img src={book.pages[page]} alt={`${book.title}, page ${page + 1}`} draggable={false} className="mx-auto h-auto w-full" />
            </div>
            <nav aria-label="Ebook pages" className="mt-4 flex items-center justify-between gap-2 text-sm">
              <button type="button" disabled={page === 0} onClick={() => showPage(page - 1)} className="rounded-lg border border-border px-3 py-2 hover:bg-white/5 disabled:opacity-40">Previous</button>
              <span aria-live="polite">{page + 1} / {book.pages.length}</span>
              <button type="button" disabled={page === book.pages.length - 1} onClick={() => showPage(page + 1)} className="rounded-lg border border-border px-3 py-2 hover:bg-white/5 disabled:opacity-40">Next</button>
            </nav>
          </>
        )}
      </dialog>
    </section>
  );
}

export default WorkHero;
