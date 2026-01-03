import { useState, useEffect } from 'react';

const OptionsApp = () => {
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState(false);

  useEffect(() => {
    chrome.storage.sync.get(['mistralApiKey'], (result) => {
      if (result.mistralApiKey) {
        setApiKey(result.mistralApiKey);
      }
    });
  }, []);

  const saveApiKey = () => {
    if (!apiKey.trim()) return;

    chrome.storage.sync.set({ mistralApiKey: apiKey.trim() }, () => {
      setStatus(true);
      setTimeout(() => {
        window.close();
      }, 1000);
    });
  };

  return (
    <div>
      <div className="bg-[#f85606] w-full h-20 flex flex-start pl-2 pt-2">
        <div>
          <img
            src="icon.png"
            className="h-15 w-15 mr-3 rounded-md border-2 border-white/20"
            alt="logo"
          />
        </div>
        <div className="flex-col">
          <h1 className="text-white font-bold text-2xl">SmartCart</h1>
          <p className="text-gray-200 text-lg">Add your API key</p>
        </div>
      </div>

      <div className="p-8 mt-10 ml-10 border border-gray-200 w-full max-w-md rounded-xl shadow-lg bg-white flex flex-col space-y-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-gray-800">Mistral API Key</h2>
          <p className="text-sm text-gray-500">
            Your key is stored locally in your browser sync storage.
          </p>
        </div>

        <input
          type="text"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Enter your API key"
          className="w-full border border-gray-300 rounded-lg py-3 px-4 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#f85606] focus:border-transparent transition-all"
        />

        <button
          onClick={saveApiKey}
          className="bg-[#f85606] text-white font-bold py-3 px-6 rounded-lg hover:bg-[#d34600] active:scale-95 cursor-pointer transition-all shadow-md"
        >
          Save Configuration
        </button>

        {status && (
          <p id="Success Message">Settings Saved Successfully.!</p>
          )}
      </div>
    </div>
  );
};

export default OptionsApp