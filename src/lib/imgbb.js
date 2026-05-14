// imgbb 이미지 업로드
// 그림판에서 그린 이미지(base64)를 imgbb에 업로드하고 URL을 받아옵니다.

export async function uploadToImgbb(base64DataUrl) {
  const apiKey = import.meta.env.VITE_IMGBB_API_KEY
  if (!apiKey) {
    throw new Error('imgbb API 키가 설정되지 않았습니다. .env 파일을 확인해주세요.')
  }

  // data:image/png;base64,XXXX 형태에서 base64 부분만 추출
  const base64 = base64DataUrl.split(',')[1]

  const formData = new FormData()
  formData.append('image', base64)
  // 24시간 후 자동 삭제 (서버 청소용 옵션 - 필요시 제거 가능)
  formData.append('expiration', '86400')

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    throw new Error('이미지 업로드 실패')
  }

  const json = await res.json()
  if (!json.success) {
    throw new Error('이미지 업로드 실패: ' + JSON.stringify(json))
  }

  return json.data.url
}
