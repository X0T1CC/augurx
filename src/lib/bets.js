import { db } from './firebase'
import { collection, addDoc, doc, updateDoc, getDoc, serverTimestamp } from 'firebase/firestore'

export async function placeBet(userId, marketId, position, amount, odds) {
  // Get user data
  const userRef = doc(db, 'users', userId)
  const userSnap = await getDoc(userRef)
  const userData = userSnap.data()
  
  // Check balance
  if (userData.balance < amount) {
    throw new Error('Insufficient balance')
  }
  
  // Calculate potential return
  const potentialReturn = amount / odds
  
  // Create bet document
  const betRef = await addDoc(collection(db, 'bets'), {
    userId,
    marketId,
    position,
    amount,
    odds,
    potentialReturn,
    status: 'pending',
    createdAt: serverTimestamp()
  })
  
  // Update user balance
  await updateDoc(userRef, {
    balance: userData.balance - amount
  })
  
  return betRef.id
}