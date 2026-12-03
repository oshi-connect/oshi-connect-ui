import { fabric } from "./fabric_loader"
import type { FabricObjectWithFrame } from "./types"

interface FrameImageOptions {
  fitRatio?: number
  replaceExisting?: boolean
  selectable?: boolean
}

export function loadFrameImageOntoCanvas(
  canvas: fabric.Canvas,
  img: HTMLImageElement,
  options: FrameImageOptions = {}
): fabric.Image {
  if (options.replaceExisting ?? true) {
    canvas
      .getObjects()
      .filter((obj) => (obj as FabricObjectWithFrame).isFrame)
      .forEach((obj) => canvas.remove(obj))
  }

  const fitRatio = options.fitRatio ?? 0.9
  const scale =
    Math.min(canvas.getWidth() / img.width, canvas.getHeight() / img.height) *
    fitRatio
  const selectable = options.selectable ?? true
  const frame = new fabric.Image(img, {
    left: canvas.getWidth() / 2,
    top: canvas.getHeight() / 2,
    originX: "center",
    originY: "center",
    scaleX: scale,
    scaleY: scale,
    selectable,
    evented: selectable,
    cornerStyle: "circle",
    transparentCorners: false,
    lockUniScaling: true
  }) as fabric.Image & FabricObjectWithFrame

  frame.isFrame = true
  canvas.add(frame)
  canvas.sendToBack(frame)
  canvas.setActiveObject(frame)
  canvas.isDrawingMode = false
  canvas.renderAll()

  return frame
}

/**
 * Shows the session frame as an image between the photo and the ink canvas.
 * On the canvas it shared a layer with the ink, so the eraser cut holes in it.
 */
export function mountSketchFrame(
  canvasWrapper: HTMLElement,
  src: string,
  width: number,
  height: number
): HTMLImageElement {
  const frame = document.createElement("img")
  frame.alt = ""
  frame.crossOrigin = "anonymous"
  frame.dataset.role = "sketch-frame"
  Object.assign(frame.style, {
    position: "absolute",
    left: "0",
    top: "0",
    pointerEvents: "none"
  })
  sizeSketchFrame(frame, width, height)
  canvasWrapper.before(frame)
  frame.src = src
  return frame
}

export function sizeSketchFrame(frame: HTMLImageElement, width: number, height: number): void {
  frame.style.width = `${width}px`
  frame.style.height = `${height}px`
}
