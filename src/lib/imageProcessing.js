// 캔버스에 그려진 흰 배경을 투명하게 만들어
// 심해 배경에 자연스럽게 떠 있는 것처럼 보이도록 합니다.

export function removeWhiteBackground(canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const { width, height } = canvas
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  // 픽셀별 처리: 흰색에 가까운 픽셀의 알파를 0으로
  // RGB 평균이 240 이상이면 거의 흰색으로 간주
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const brightness = (r + g + b) / 3
    if (brightness > 240) {
      data[i + 3] = 0 // 알파 0
    } else if (brightness > 210) {
      // 회색 가장자리는 부드럽게 페이드 (안티앨리어싱)
      const ratio = (brightness - 210) / 30
      data[i + 3] = Math.round(data[i + 3] * (1 - ratio))
    }
  }

  ctx.putImageData(imageData, 0, 0)
  return canvas
}

// 캔버스 내용을 트림(여백 잘라내기)해서 더 작은 이미지로
export function trimCanvas(canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const { width, height } = canvas
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  let minX = width, minY = height, maxX = 0, maxY = 0
  let hasContent = false

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3]
      if (alpha > 10) {
        hasContent = true
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  if (!hasContent) return canvas

  // 약간의 패딩 추가
  const pad = 10
  minX = Math.max(0, minX - pad)
  minY = Math.max(0, minY - pad)
  maxX = Math.min(width - 1, maxX + pad)
  maxY = Math.min(height - 1, maxY + pad)

  const trimW = maxX - minX + 1
  const trimH = maxY - minY + 1

  const out = document.createElement('canvas')
  out.width = trimW
  out.height = trimH
  out.getContext('2d').drawImage(canvas, minX, minY, trimW, trimH, 0, 0, trimW, trimH)
  return out
}

// 데이터 URL의 크기를 작게 유지하기 위해 최대 폭/높이로 리사이즈
export function resizeCanvas(canvas, maxSize = 500) {
  const { width, height } = canvas
  if (width <= maxSize && height <= maxSize) return canvas
  const ratio = Math.min(maxSize / width, maxSize / height)
  const out = document.createElement('canvas')
  out.width = Math.round(width * ratio)
  out.height = Math.round(height * ratio)
  const ctx = out.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(canvas, 0, 0, out.width, out.height)
  return out
}
