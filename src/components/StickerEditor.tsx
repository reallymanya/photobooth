import { useEffect, useRef, useState } from 'react'
import { Stage, Layer, Image as KImage, Transformer } from 'react-konva'
import useImage from 'use-image'
import type Konva from 'konva'
import { Trash2, Download } from 'lucide-react'
import { motion } from 'framer-motion'
import { StickerPicker } from './StickerPicker'

export type StickerInstance = {
  id: string
  src: string
  x: number
  y: number
  rotation: number
  scaleX: number
  scaleY: number
}

type Props = {
  stripDataUrl: string
  width: number
  height: number
  onDownload: (stage: Konva.Stage) => void
  onReset: () => void
}

export function StickerEditor({ stripDataUrl, width, height, onDownload, onReset }: Props) {
  const stageRef = useRef<Konva.Stage | null>(null)
  const trRef = useRef<Konva.Transformer | null>(null)
  const [stickers, setStickers] = useState<StickerInstance[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const [bgImage] = useImage(stripDataUrl)

  // displayed size — fit within viewport so controls + sticker tray stay visible
  const [size, setSize] = useState({ w: width, h: height })
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function fit() {
      // Reserve space for: title, buttons, sticker picker, page padding.
      // Smaller reservation on small viewports so the strip stays usable.
      const isMobile = window.innerWidth < 640
      const RESERVED = isMobile ? 240 : 290
      const availH = Math.max(240, window.innerHeight - RESERVED)
      const availW = Math.min(window.innerWidth - 24, isMobile ? 280 : 320)
      const scale = Math.min(availW / width, availH / height)
      setSize({ w: width * scale, h: height * scale })
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [width, height])

  const displayW = size.w
  const displayH = size.h
  const scale = displayW / width

  // attach transformer to selected
  useEffect(() => {
    const tr = trRef.current
    const stage = stageRef.current
    if (!tr || !stage) return
    if (!selectedId) {
      tr.nodes([])
      tr.getLayer()?.batchDraw()
      return
    }
    const node = stage.findOne(`#${selectedId}`)
    if (node) {
      tr.nodes([node])
      tr.getLayer()?.batchDraw()
    }
  }, [selectedId, stickers.length])

  const addSticker = (src: string) => {
    const id = `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    setStickers((prev) => [
      ...prev,
      {
        id,
        src,
        x: width / 2,
        y: height / 2,
        rotation: 0,
        scaleX: 0.6,
        scaleY: 0.6,
      },
    ])
    setSelectedId(id)
  }

  const updateSticker = (id: string, patch: Partial<StickerInstance>) => {
    setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }

  const deleteSelected = () => {
    if (!selectedId) return
    setStickers((prev) => prev.filter((s) => s.id !== selectedId))
    setSelectedId(null)
  }

  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (e.target === e.target.getStage()) setSelectedId(null)
    if (e.target.getClassName?.() === 'Image' && e.target.attrs?.name === 'background') {
      setSelectedId(null)
    }
  }

  return (
    <div className="flex flex-col items-center gap-2.5 sm:gap-3 px-3 sm:px-4 pb-24 sm:pb-28 w-full">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display italic text-xl sm:text-2xl text-brown-warm"
      >
        decorate your strip
      </motion.div>

      <div ref={containerRef} className="relative" style={{ width: displayW, height: displayH }}>
        <Stage
          ref={stageRef}
          width={displayW}
          height={displayH}
          scaleX={scale}
          scaleY={scale}
          onMouseDown={handleStageClick}
          onTouchStart={handleStageClick}
          className="rounded-md shadow-cozy bg-white"
        >
          <Layer>
            {bgImage && (
              <KImage image={bgImage} width={width} height={height} name="background" listening={false} />
            )}
            {stickers.map((s) => (
              <StickerNode
                key={s.id}
                sticker={s}
                isSelected={s.id === selectedId}
                onSelect={() => setSelectedId(s.id)}
                onChange={(patch) => updateSticker(s.id, patch)}
              />
            ))}
            <Transformer
              ref={trRef}
              rotateEnabled
              keepRatio
              enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
              boundBoxFunc={(oldBox, newBox) => {
                if (Math.abs(newBox.width) < 30 || Math.abs(newBox.height) < 30) return oldBox
                return newBox
              }}
            />
          </Layer>
        </Stage>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-2">
        <button
          type="button"
          onClick={deleteSelected}
          disabled={!selectedId}
          aria-label="Delete sticker"
          className="grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-full bg-white/90 text-brown-warm shadow-soft hover:scale-105 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Trash2 size={16} />
        </button>
        <button
          type="button"
          onClick={() => stageRef.current && onDownload(stageRef.current)}
          className="font-display italic flex items-center gap-2 rounded-full bg-[#5b0a17] px-5 sm:px-6 py-2.5 sm:py-3 text-cream text-[15px] sm:text-base shadow-[0_8px_24px_rgba(91,10,23,0.35)] ring-1 ring-[#8a0e22] hover:scale-105 active:scale-95 transition"
        >
          <Download size={16} /> download
        </button>
        <button
          type="button"
          onClick={onReset}
          className="font-display italic rounded-full bg-white/80 px-4 sm:px-5 py-2.5 sm:py-3 text-sm text-brown-warm shadow-soft hover:scale-105 transition"
        >
          new strip
        </button>
      </div>

      <StickerPicker onPick={addSticker} />
    </div>
  )
}

function StickerNode({
  sticker,
  isSelected,
  onSelect,
  onChange,
}: {
  sticker: StickerInstance
  isSelected: boolean
  onSelect: () => void
  onChange: (patch: Partial<StickerInstance>) => void
}) {
  const [img] = useImage(sticker.src, 'anonymous')
  if (!img) return null
  return (
    <KImage
      id={sticker.id}
      image={img}
      x={sticker.x}
      y={sticker.y}
      offsetX={img.width / 2}
      offsetY={img.height / 2}
      rotation={sticker.rotation}
      scaleX={sticker.scaleX}
      scaleY={sticker.scaleY}
      draggable
      onMouseDown={onSelect}
      onTouchStart={onSelect}
      onTap={onSelect}
      onClick={onSelect}
      onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() })}
      onTransformEnd={(e) => {
        const node = e.target as Konva.Image
        onChange({
          x: node.x(),
          y: node.y(),
          rotation: node.rotation(),
          scaleX: node.scaleX(),
          scaleY: node.scaleY(),
        })
      }}
      stroke={isSelected ? '#8B6F5C' : undefined}
      strokeWidth={isSelected ? 1 : 0}
    />
  )
}
