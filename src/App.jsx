import { useState } from "react";
import { useAuth } from "./contexts/AuthContext";
import AuthModal from "./components/AuthModal";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "./lib/firebase";

const HARD_CODED_MARKET = {
  id: "btc-62500",
  question: "Will BTC hit 62,500 today?",
};

function App() {
  const { user, userData, setUserData, logout } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  const [side, setSide] = useState(null); // "yes" | "no"
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("idle"); // "idle" | "resolving" | "result"
  const [result, setResult] = useState(null); // "win" | "lose"

  if (!user) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <button
          onClick={() => setShowAuth(true)}
          className="px-6 py-3 bg-blue-600 rounded-lg font-bold"
        >
          Login to Play
        </button>
        <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
      </div>
    );
  }

  const balance = userData?.balance ?? 10000;

  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

const confirmBet = async () => {
  const bet = parseFloat(amount);
  if (!side || !bet || bet <= 0 || bet > balance) return;

  setStatus("resolving");

  // Wait 2 seconds (fake resolve time)
  await sleep(2000);

  const didWin = Math.random() > 0.5; // 50/50 for v0
  const newBalance = didWin ? balance + bet : balance - bet;

  // Update Firestore
  await updateDoc(doc(db, "users", user.uid), {
    balance: newBalance,
  });

  // Update local state
  setUserData({ ...userData, balance: newBalance });

  setResult(didWin ? "win" : "lose");
  setStatus("result");
};

  const reset = () => {
    setSide(null);
    setAmount("");
    setStatus("idle");
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="font-bold">AugurX v0</div>
          <div className="flex items-center gap-4">
            <div className="font-mono text-green-400">
              {balance.toLocaleString()}
            </div>
            <button
              onClick={logout}
              className="px-3 py-1 bg-white/10 rounded"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-3xl mx-auto px-4 py-12 flex flex-col items-center gap-6">
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 w-full text-center">
          <h2 className="text-xl font-bold mb-4">
            {HARD_CODED_MARKET.question}
          </h2>

          {status === "idle" && (
            <>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <button
                  onClick={() => setSide("yes")}
                  className={`p-4 rounded-lg border ${
                    side === "yes"
                      ? "border-green-500 bg-green-500/20"
                      : "border-white/10"
                  }`}
                >
                  YES
                </button>
                <button
                  onClick={() => setSide("no")}
                  className={`p-4 rounded-lg border ${
                    side === "no"
                      ? "border-red-500 bg-red-500/20"
                      : "border-white/10"
                  }`}
                >
                  NO
                </button>
              </div>

              <input
                type="number"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full mb-4 px-4 py-2 bg-black/50 border border-white/20 rounded"
              />

              <div className="space-y-3">
  <div className="text-center text-lg font-bold animate-pulse">
  <span className="text-slate-300">You are risking </span>
  <span className="transition-colors duration-500 text-red-500">
    {amount || 0}
  </span>
  <span className="text-slate-300"> credits</span>
</div>

  <button
    onClick={confirmBet}
    disabled={!side || !amount || amount <= 0 || amount > balance}
    className="w-full py-4 text-xl font-extrabold tracking-wide bg-red-600 hover:bg-red-500 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg transition-all"
  >
    COMMIT
  </button>
</div>
            </>
          )}

          {status === "resolving" && (
  <div className="flex flex-col items-center justify-center gap-6 py-12">
    <div className="text-3xl font-extrabold animate-pulse">
      Cross your fingers 🤞
    </div>
    <div className="text-slate-400">
      The market is resolving...
    </div>
    <div className="text-sm text-slate-500">
      This is where it goes your way… or it doesn’t.
    </div>
  </div>
)}

          {status === "result" && (
            <div className="space-y-4">
              <div
                className={`text-2xl font-bold ${
                  result === "win" ? "text-green-400" : "text-red-400"
                }`}
              >
                {result === "win" ? "You Won!" : "You Lost"}
              </div>
              <button
                onClick={reset}
                className="w-full py-3 bg-white/10 rounded-lg font-bold"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;