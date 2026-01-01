import { useState } from 'react'

function App() {
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);

  const handleAnalyze = () => {
    setStatus('loading');
    // Here you will eventually call your background/content script logic
    // Simulating a delay for now:
    setTimeout(() => {
      setResult({
        sentiment: "Highly Positive",
        score: 88,
        summary: "Most users praise the build quality, though some mention slow delivery.",
        pros: ["Genuine product", "Good packaging"],
        cons: ["Delivery delay"]
      });
      setStatus('success');
    }, 2000);
  };

  return (
    <div className="bg-gray-50 h-125 w-90 flex flex-col overflow-hidden shadow-xl">
      
      {/* Header */}
      <div className="bg-[#f85606] w-full h-20 flex justify-start items-center p-4 shadow-md">
        <img src="icon.png" className="h-12 w-12 mr-3 rounded-lg border-2 border-white/20" alt="logo" />
        <div className="flex flex-col">
          <h1 className="text-white text-xl font-bold leading-tight">Smart Cart</h1>
          <p className="text-orange-100 text-xs font-medium">Daraz Review Analyzer</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-4 overflow-y-auto">
        
        {status === 'idle' && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
            <div className="bg-orange-100 p-4 rounded-full">
              <span className="text-4xl">🔎</span>
            </div>
            <div>
              <h2 className="text-gray-700 font-bold text-lg">Ready to Analyze?</h2>
              <p className="text-gray-500 text-sm px-4">Open a Daraz product page and click the button below to see AI insights.</p>
            </div>
            <button 
              onClick={handleAnalyze}
              className="w-full bg-[#f85606] hover:bg-[#d44905] text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95"
            >
              Analyze Reviews
            </button>
          </div>
        )}

        {status === 'loading' && (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#f85606]"></div>
            <p className="text-[#f85606] font-medium animate-pulse">Scanning reviews with Gemini...</p>
          </div>
        )}

        {status === 'success' && result && (
          <div className="space-y-4 animate-in fade-in duration-500">
            {/* Score Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                <p className="text-[10px] text-gray-400 font-bold uppercase">Sentiment</p>
                <p className="text-green-600 font-bold text-lg">{result.sentiment}</p>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                <p className="text-[10px] text-gray-400 font-bold uppercase">Trust Score</p>
                <p className="text-blue-600 font-bold text-lg">{result.score}%</p>
              </div>
            </div>

            {/* AI Summary */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <h3 className="text-gray-700 font-bold text-sm mb-2 flex items-center gap-1">
                ✨ AI Summary
              </h3>
              <p className="text-gray-600 text-xs leading-relaxed italic">
                "{result.summary}"
              </p>
            </div>

            {/* Pros & Cons */}
            <div className="space-y-2">
               <div className="bg-green-50 p-3 rounded-lg">
                  <p className="text-green-700 text-[11px] font-bold mb-1 uppercase tracking-wider">Pros</p>
                  {result.pros.map((pro, i) => <div key={i} className="text-xs text-green-800">• {pro}</div>)}
               </div>
               <div className="bg-red-50 p-3 rounded-lg">
                  <p className="text-red-700 text-[11px] font-bold mb-1 uppercase tracking-wider">Cons</p>
                  {result.cons.map((con, i) => <div key={i} className="text-xs text-red-800">• {con}</div>)}
               </div>
            </div>

            <button 
              onClick={() => setStatus('idle')}
              className="w-full py-2 text-xs text-gray-400 hover:text-orange-600 font-medium transition-colors"
            >
              ← Analyze another product
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="p-3 text-center border-t border-gray-100 bg-white">
        <button className="text-[10px] text-gray-400 hover:underline">
          Settings & API Key
        </button>
      </footer>
    </div>
  )
}

export default App