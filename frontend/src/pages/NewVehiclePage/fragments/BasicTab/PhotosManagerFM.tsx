import { useEffect, useMemo, useRef, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { AnimatePresence, motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { Badge } from '@components/ui/badge';
import { Button } from '@components/ui/button';
import { FormItem, FormMessage } from '@components/ui/form';
import { Eye, Trash2, Upload, Camera, X } from 'lucide-react';
import { cn } from '@lib/utils';

const MAX_SIZE = 5 * 1024 * 1024;
const SLOT_COUNT = 8;

const ACCEPT = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/avif': ['.avif'],
};

type ExistingPhoto = { id: string; url: string; thumbUrl?: string };

const fileIdMap = new WeakMap<File, string>();
const getStableId = (f: File) => {
  let id = fileIdMap.get(f);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    fileIdMap.set(f, id);
  }
  return id;
};

const TILE_BASE =
  'group relative overflow-hidden rounded-md border bg-background shadow-sm transition-shadow hover:shadow-md w-full';
const TILE_BOX = { aspectRatio: '4 / 3' } as const;

function SortableTile({
  id,
  url,
  isMain,
  onPreview,
  onRemove,
}: {
  id: string;
  url: string;
  isMain: boolean;
  onPreview: () => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div
      ref={setNodeRef}
      style={{ ...style, ...TILE_BOX }}
      className={cn(TILE_BASE, isDragging && 'ring-2 ring-primary')}
      {...attributes}
      {...listeners}
      aria-grabbed={isDragging}
    >
      <img src={url} alt="" className="w-full h-full object-cover" />
      {isMain && <Badge className="absolute left-2 top-2">GŁÓWNE</Badge>}

      <div className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />

      <div
        className="absolute right-2 top-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <Button type="button" size="icon" variant="secondary" onClick={onPreview} title="Podgląd">
          <Eye className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="destructive"
          onClick={onRemove}
          title="Usuń z kolejki"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export default function PhotosManagerFM() {
  const form = useFormContext();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const files = (form.watch('newPhotos') as File[] | undefined) ?? [];
  const kept = (form.watch('keptPhotoIds') as string[] | undefined) ?? [];
  const allExisting = ((form.getValues() as any).photos ?? []) as ExistingPhoto[];

  const existingKept = useMemo(
    () => allExisting.filter((p) => kept.includes(p.id)),
    [allExisting, kept]
  );

  const urlsRef = useRef<string[]>([]);
  useEffect(() => {
    return () => {
      urlsRef.current.forEach(URL.revokeObjectURL);
      urlsRef.current = [];
    };
  }, []);

  const capacity = Math.max(0, SLOT_COUNT - existingKept.length - files.length);
  const showAddTile = capacity > 0;
  const placeholders = Math.max(
    0,
    SLOT_COUNT - existingKept.length - files.length - (showAddTile ? 1 : 0)
  );

  const onDrop = (accepted: File[]) => {
    if (capacity <= 0 || !accepted?.length) return;
    const allowed = accepted.slice(0, capacity);
    const next = [...files, ...allowed];
    form.setValue('newPhotos', next, { shouldDirty: true, shouldValidate: true });
  };
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: ACCEPT,
    maxSize: MAX_SIZE,
    multiple: true,
    onDrop,
    disabled: capacity <= 0,
    maxFiles: capacity || undefined,
    noClick: true,
  });

  const items = useMemo(() => files.map((f) => ({ id: getStableId(f), file: f })), [files]);
  const itemIds = items.map((it) => it.id);

  const hasMainExisting = existingKept.length > 0;

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => e.key === 'Escape' && setPreviewUrl(null);
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  const onDragEnd = (e: DragEndEvent) => {
    setIsDragging(false);
    const { active, over } = e;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((it) => it.id === active.id);
    const newIndex = items.findIndex((it) => it.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(items, oldIndex, newIndex);
    form.setValue(
      'newPhotos',
      reordered.map((it) => it.file),
      { shouldDirty: true }
    );
  };

  return (
    <>
      <FormItem className="space-y-3">
        <div
          {...getRootProps()}
          className={cn(
            'rounded-md',
            isDragActive
              ? 'border-2 border-dashed border-primary'
              : 'border-2 border-dashed border-transparent'
          )}
        >
          <input {...getInputProps()} />

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {existingKept.map((p, idx) => (
              <motion.div
                key={`ex-${p.id}`}
                layout
                className={TILE_BASE}
                style={TILE_BOX}
                animate={{ pointerEvents: isDragging ? 'none' : 'auto' }}
              >
                <img src={p.thumbUrl ?? p.url} alt="" className="w-full h-full object-cover" />
                {idx === 0 && (
                  <span className="absolute left-2 top-2 inline-block px-2 py-0.5 text-xs rounded bg-primary text-primary-foreground">
                    GŁÓWNE
                  </span>
                )}

                <div className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />

                <div
                  className="absolute right-2 top-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto"
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    onClick={() => setPreviewUrl(p.thumbUrl ?? p.url)}
                    title="Podgląd"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    onClick={() => {
                      const next = kept.filter((id) => id !== p.id);
                      form.setValue('keptPhotoIds', next, { shouldDirty: true });
                    }}
                    title="Oznacz do usunięcia"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            ))}

            <DndContext
              collisionDetection={closestCenter}
              onDragStart={() => setIsDragging(true)}
              onDragEnd={onDragEnd}
            >
              <SortableContext items={itemIds} strategy={rectSortingStrategy}>
                {items.map((it, idx) => {
                  const url = URL.createObjectURL(it.file);
                  urlsRef.current.push(url);
                  return (
                    <SortableTile
                      key={it.id}
                      id={it.id}
                      url={url}
                      isMain={!hasMainExisting && idx === 0}
                      onPreview={() => setPreviewUrl(url)}
                      onRemove={() => {
                        const next = files.filter((f) => f !== it.file);
                        form.setValue('newPhotos', next, { shouldDirty: true });
                      }}
                    />
                  );
                })}
              </SortableContext>
            </DndContext>

            {showAddTile && (
              <div
                role="button"
                tabIndex={0}
                onClick={() => open()}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && open()}
                className={cn(
                  TILE_BASE,
                  'border-2 border-dashed bg-muted/30 text-muted-foreground cursor-pointer flex items-center justify-center'
                )}
                style={TILE_BOX}
                aria-label="Dodaj zdjęcie"
              >
                <div className="flex flex-col items-center gap-1">
                  <Upload className="h-6 w-6" />
                  <span className="text-sm">Dodaj zdjęcie</span>
                  <span className="text-xs">Pozostało: {capacity}</span>
                </div>
              </div>
            )}

            {Array.from({ length: placeholders }).map((_, i) => (
              <div
                key={`ph-${i}`}
                role="button"
                tabIndex={0}
                onClick={() => showAddTile && open()}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && showAddTile && open()}
                className={cn(
                  TILE_BASE,
                  'flex items-center justify-center bg-muted/20 text-muted-foreground',
                  showAddTile ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'
                )}
                style={TILE_BOX}
                title={showAddTile ? 'Dodaj zdjęcie' : 'Limit zdjęć wyczerpany'}
              >
                <Camera className="h-6 w-6" />
              </div>
            ))}
          </div>
        </div>

        <FormMessage />
      </FormItem>

      <AnimatePresence>
        {previewUrl && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewUrl(null)}
          >
            <motion.img
              src={previewUrl}
              alt="preview"
              className="max-h-[90vh] max-w-[90vw] rounded-lg shadow-lg"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
            />
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="absolute top-4 right-4"
              onClick={() => setPreviewUrl(null)}
              title="Zamknij podgląd"
            >
              <X className="h-5 w-5" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
