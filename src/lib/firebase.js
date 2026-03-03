import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyB1FTzSayuR_5URt498-2kgFApvLjfMcwA",
  authDomain: "marked-4ac56.firebaseapp.com",
  projectId: "marked-4ac56",
  storageBucket: "marked-4ac56.firebasestorage.app",
  messagingSenderId: "17832523459",
  appId: "1:17832523459:web:9dac9e62ac466bdfc5d476"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)