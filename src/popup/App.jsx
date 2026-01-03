import { useState } from 'react'

function App() {
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);

  async function analyzeWithMistral(reviews, apiKey) {
    const reviewData = reviews.map(r => `Rating: ${r.rating || 'Not provided'} stars | Review: ${r.text}`).join("\n---\n");

    const prompt = `You are an expert e-commerce analyst. Analyze the following product reviews from Daraz Sri Lanka. 
                    Many reviews are in Sinhalese or "Singlish"; please translate and factor them into your analysis.

                    Input Data (Reviews & Ratings):
                    "${reviewData}"

                    Task:
                    1. Calculate a "Trust Score" (0-100) by balancing the average star rating with the consistency of the review text.
                    2. Determine the overall Sentiment (e.g., "Highly Positive", "Mixed", "Negative").
                    3. Write a concise "AI Summary" (max 4 sentences) that covers the majority consensus.
                    4. Identify the top 4-5 specific Pros and Cons mentioned most frequently.

                    Return ONLY a JSON object with this exact structure for my UI:
                    {
                      "sentiment": "string",
                      "score": number,
                      "summary": "string",
                      "pros": ["string", "string"],
                      "cons": ["string", "string"]
                    }`;

    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "mistral-small-latest",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) throw new Error(`API Error: ${response.statusText}`);

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  }

  const handleAnalyze = () => {
    setStatus('loading');

    //Fetch the API key from sync storage
    chrome.storage.sync.get(["mistralApiKey"], ({ mistralApiKey }) => {
      console.log("API KEY:", mistralApiKey ? "Found" : "Missing");

      if (!mistralApiKey) {
        alert("Please set your Mistral API key in Settings.");
        setStatus('idle');
        return;
      }

      // 2. Query the active Daraz tab
      chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
        if (!tab) {
          setStatus('idle');
          return;
        }

        // 3. Request reviews from content.js (matches your "GET_REVIEWS" type)
        chrome.tabs.sendMessage(tab.id, { type: "GET_REVIEWS" }, async (response) => {
          
          // Handle runtime connection errors
          if (chrome.runtime.lastError) {
            console.error("Error:", chrome.runtime.lastError.message);
            alert("Please refresh the Daraz page and try again.");
            setStatus('idle');
            return;
          }

          if (!response || !response.reviews || response.reviews.length === 0) {
            alert("No reviews found on this page.");
            setStatus('idle');
            return;
          }

          // 4. Send reviews to Mistral for analysis
          try {
            console.log("Calling Mistral API...");
            const aiResult = await analyzeWithMistral(response.reviews, mistralApiKey);
            
            setResult(aiResult);
            setStatus('success');
          } catch (error) {
            console.error("Mistral AI Error:", error);
            alert("AI Analysis failed: " + error.message);
            setStatus('idle');
          }
        });
      });
    });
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
            <p className="text-[#f85606] font-medium animate-pulse">Scanning reviews with AI...</p>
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