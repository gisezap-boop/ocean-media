// Firebase 실시간 DB 연결 모듈
// 두 화면 사이에 생명체 데이터를 실시간으로 동기화하는 역할을 합니다.
import { initializeApp } from 'firebase/app'
import {
  getDatabase,
  ref,
  push,
  onChildAdded,
  query,
  orderByChild,
  startAt,
  serverTimestamp,
} from 'firebase/database'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)
const db = getDatabase(app)

// 새로운 생명체 데이터를 DB에 추가
export async function submitCreature({ name, imageUrl, soundData }) {
  const creaturesRef = ref(db, 'creatures')
  await push(creaturesRef, {
    name,
    imageUrl,
    soundData,
    createdAt: serverTimestamp(),
  })
}

// 출력 화면에서 호출 - 새 생명체 등장 이벤트 구독
// '지금 이 시점 이후'에 추가되는 것만 받도록 startAt 사용
export function subscribeNewCreatures(callback) {
  const startTime = Date.now()
  const q = query(
    ref(db, 'creatures'),
    orderByChild('createdAt'),
    startAt(startTime),
  )
  const unsubscribe = onChildAdded(q, (snapshot) => {
    const data = snapshot.val()
    if (!data) return
    callback({ id: snapshot.key, ...data })
  })
  return unsubscribe
}
