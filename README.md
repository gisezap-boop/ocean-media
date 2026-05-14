# 🌊 인터랙티브 오션미디어

미지의 심해. 관람객이 직접 생명체를 그리고 울음소리를 녹음하여 풀어주는 인터랙티브 미디어 아트.

## 작동 방식

- **출력 화면 (`/display`)** : 큰 모니터/프로젝터에 띄워두는 심해 배경. 새 생명체가 등장합니다.
- **입력 화면 (`/input`)** : 태블릿/폰/노트북에서 관람객이 이름·그림·소리를 입력합니다.

두 화면은 **Firebase Realtime Database**로 실시간 연결됩니다.

---

## 🛠 처음 한 번만 - 설정 가이드

### 1단계. 코드 다운로드 & 의존성 설치

```bash
npm install
```

### 2단계. Firebase 프로젝트 만들기 (무료, 5분)

1. https://console.firebase.google.com 접속 → **프로젝트 추가**
2. 프로젝트 이름 입력 (예: `ocean-media`) → Google Analytics는 꺼도 됨 → **만들기**
3. 좌측 메뉴 **빌드 → Realtime Database** → **데이터베이스 만들기** 클릭
   - 위치: `us-central1` 또는 가까운 곳
   - **테스트 모드**로 시작 (30일간 누구나 읽기/쓰기 가능 - 전시 끝나면 보안 규칙 변경 권장)
4. 좌측 상단 ⚙️ → **프로젝트 설정** → 아래 **내 앱** → **`</>` (웹 아이콘)** 클릭
5. 앱 닉네임 입력 → **앱 등록** → 표시된 `firebaseConfig` 값을 복사해둠

### 3단계. imgbb API 키 받기 (무료, 1분)

1. https://api.imgbb.com 접속 → 우상단 **Get API key** 클릭
2. 이메일로 가입 또는 로그인 → API 키 발급 → 복사

### 4단계. `.env` 파일 만들기

프로젝트 루트에 `.env.example` 을 복사해서 `.env` 파일을 만들고 위에서 받은 값을 채워 넣습니다:

```bash
cp .env.example .env
```

`.env` 파일을 열어서:

```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=ocean-media.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://ocean-media-default-rtdb.firebaseio.com
VITE_FIREBASE_PROJECT_ID=ocean-media
VITE_FIREBASE_STORAGE_BUCKET=ocean-media.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:1234...:web:abcd...

VITE_IMGBB_API_KEY=abcdef1234567890
```

> 💡 `VITE_FIREBASE_DATABASE_URL` 은 firebaseConfig 객체에 안 보일 수 있어요. Realtime Database 페이지 상단의 `https://xxxx-default-rtdb.firebaseio.com` 주소가 그것입니다.

### 5단계. 로컬에서 실행해보기

```bash
npm run dev
```

브라우저에서 `http://localhost:5173` 으로 접속.

- `/display` → 출력 화면 (한 탭)
- `/input` → 입력 화면 (다른 탭/기기)

같은 Wi-Fi의 다른 기기에서도 접속 가능합니다 (`http://[내PC IP]:5173`).

---

## 🚀 배포하기 (GitHub + Vercel)

### A. GitHub 업로드

```bash
git init
git add .
git commit -m "first commit"
# GitHub에서 새 repo 만들고:
git remote add origin https://github.com/your-name/ocean-media.git
git push -u origin main
```

> ⚠️ `.env` 파일은 절대 GitHub에 올라가면 안 됩니다 (`.gitignore`에 포함되어 있어 안전).

### B. Vercel 배포

1. https://vercel.com 접속 → GitHub로 로그인
2. **Add New → Project** → 위에서 만든 repo 선택
3. **Framework Preset**: `Vite` 자동 감지
4. **Environment Variables** 섹션에서 `.env` 파일의 모든 값을 하나씩 추가:
   - `VITE_FIREBASE_API_KEY` → 값 입력
   - `VITE_FIREBASE_AUTH_DOMAIN` → 값 입력
   - ... (총 8개)
5. **Deploy** 클릭

완료되면 `https://your-project.vercel.app` 주소를 받게 됩니다.

- 출력: `https://your-project.vercel.app/display`
- 입력: `https://your-project.vercel.app/input`

---

## 🎮 사용자 흐름

1. 큰 모니터에 `/display` 띄움 (한 번 클릭으로 오디오 자동재생 해제)
2. 관람객이 태블릿/폰으로 `/input` 접속
3. 시작하기 → 이름 입력 → 그림 → 3초 녹음 → 제출
4. 큰 모니터에 생명체 등장 (울음소리 2번 + 10초 부유 후 사라짐)
5. 최대 5마리까지 동시 등장

---

## 📁 폴더 구조

```
src/
├── pages/
│   ├── Home.jsx          # / (모드 선택)
│   ├── DisplayScreen.jsx # /display (출력)
│   └── InputScreen.jsx   # /input (입력)
├── components/
│   ├── DrawingCanvas.jsx # 그림판
│   ├── AudioRecorder.jsx # 녹음기
│   └── Creature.jsx      # 등장 생명체
├── lib/
│   ├── firebase.js       # DB 통신
│   ├── imgbb.js          # 이미지 업로드
│   └── imageProcessing.js # 흰 배경 투명화 등
├── App.jsx
├── main.jsx
└── index.css             # 전역 스타일
```

---

## 🔧 문제 해결

**"이미지 업로드 실패"**: imgbb API 키 확인. 또는 imgbb 무료 한도 초과.

**출력 화면에 생명체가 안 나타남**: Firebase Database URL 확인. 콘솔에서 `Permission denied` 오류 시, Realtime Database 보안 규칙이 테스트 모드인지 확인.

**소리가 안 들림**: 출력 화면을 한 번 클릭했는지 확인 (브라우저 자동재생 정책).

**마이크 권한 거부**: 브라우저 주소창 좌측 자물쇠 → 사이트 설정 → 마이크 허용.

**iOS Safari 녹음 안됨**: HTTPS여야 함. Vercel 배포 후엔 자동 HTTPS이지만, 로컬은 `http://`라서 일부 모바일 브라우저에서 마이크 권한이 막힐 수 있음.
