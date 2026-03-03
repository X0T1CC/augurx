import { createContext, useContext, useState, useEffect } from 'react'
import { auth, db } from '../lib/firebase'
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged 
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'

const AuthContext = createContext()

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)

  async function signup(email, password, username) {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    // Create user document in Firestore
    await setDoc(doc(db, 'users', cred.user.uid), {
      email,
      username,
      balance: 10000,
      totalProfit: 0,
      winRate: 0,
      rank: 'Bronze',
      createdAt: new Date().toISOString()
    })
    return cred
  }

  async function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  async function logout() {
    return signOut(auth)
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) {
        const snap = await getDoc(doc(db, 'users', u.uid))
        setUserData(snap.data())
      } else {
        setUserData(null)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const value = {
    user,
    userData,
    signup,
    login,
    logout,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}