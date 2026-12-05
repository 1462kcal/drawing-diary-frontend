// TODO: 레이어 전체를 하나의 결과물로 합성한 뒤 opacity를 적용하도록 개선 필요.
// 현재는 Stroke 단위 합성으로 인해 겹친 부분의 농도가 달라짐

import { forwardRef, useEffect, useState } from "react";
import Konva from "konva";
import { Stage, Layer, Line, Image as KonvaImage } from "react-konva";

import useCanvas from "../hooks/useCanvas";
import { useCanvasStore } from "../store/canvasStore";

const CanvasStage = forwardRef<Konva.Stage, {}>((_, ref) => {
  const { layers, startDrawing, draw, endDrawing } = useCanvas();

  // 저장된 Canvas 이미지 데이터
  const canvasImageData = useCanvasStore((state) => state.canvasImageData);

  // Base64 이미지를 Konva에서 사용할 수 있도록 Image 객체로 변환
  const [savedImage, setSavedImage] = useState<HTMLImageElement | null>(null);

  // ========================================
  // 저장된 Canvas 이미지 불러오기
  // ========================================

  useEffect(() => {
    if (!canvasImageData) {
      setSavedImage(null);
      return;
    }

    const image = new window.Image();

    // Base64 문자열 또는 Data URL 모두 처리
    const imageUrl = canvasImageData.startsWith("data:image")
      ? canvasImageData
      : `data:image/png;base64,${canvasImageData}`;

    image.onload = () => {
      setSavedImage(image);
    };

    image.onerror = () => {
      console.error("저장된 Canvas 이미지 로딩 실패");
      setSavedImage(null);
    };

    image.src = imageUrl;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [canvasImageData]);

  return (
    <div className="canvas-stage-wrapper">
      <Stage
        ref={ref}
        width={1000}
        height={700}
        onPointerDown={(e) => {
          e.evt.preventDefault();

          const stage = e.target.getStage();

          if (!stage) return;

          startDrawing(stage);
        }}
        onPointerMove={(e) => {
          e.evt.preventDefault();

          const stage = e.target.getStage();

          if (!stage) return;

          draw(stage);
        }}
        onPointerUp={(e) => {
          e.evt.preventDefault();

          endDrawing();
        }}
        onPointerLeave={endDrawing}
      >
        {/* ========================================
            저장된 이미지 Layer
            기존 그림을 배경 이미지로 표시
        ======================================== */}

        {savedImage && (
          <Layer listening={false}>
            <KonvaImage
              image={savedImage}
              x={0}
              y={0}
              width={1000}
              height={700}
              listening={false}
            />
          </Layer>
        )}

        {/* ========================================
            Drawing Layers
            기존 레이어 및 Stroke 렌더링
        ======================================== */}

        {[...layers].reverse().map((canvasLayer) => (
          <Layer
            key={canvasLayer.id}
            visible={canvasLayer.visible}
            opacity={canvasLayer.opacity / 100}
          >
            {canvasLayer.strokes.map((stroke) => (
              <Line
                key={stroke.id}
                points={stroke.points}
                stroke={stroke.color}
                strokeWidth={stroke.strokeWidth}
                opacity={stroke.opacity / 100}
                lineCap="round"
                lineJoin="round"
                tension={0.5}
                globalCompositeOperation={
                  stroke.tool === "eraser" ? "destination-out" : "source-over"
                }
              />
            ))}
          </Layer>
        ))}
      </Stage>
    </div>
  );
});

CanvasStage.displayName = "CanvasStage";

export default CanvasStage;
