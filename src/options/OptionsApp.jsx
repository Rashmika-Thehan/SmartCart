import { useState, useEffect } from 'react';
const OptionsApp = () => {
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState(false);

  useEffect(() =>{
    chrome.storage.sync.get(['mistralApiKey'], (result) =>{
      if(result.mistralApiKey){
        setApiKey(result.mistralApiKey);
      }
    });
  }, []);

  const saveApiKey = () => {
    if(!apiKey.trim()) return;

    chrome.storage.sync.set({'mistralApiKey': apiKey.trim()}, () => {
      setStatus(true);
      setTimeout(() => {window.close();}, 1000);
    })
  }
  return (
    <div>
      <div className='bg-[#f85606] w-full h-8 '>
        <h1>SmartCart</h1>
        <p>Add your API key</p>
      </div>
      <div className='p-10'>
        <input type="text" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Enter your API key"></input>
      </div>

      <button onClick={saveApiKey}>Save Key</button>

      {status && (
        <p id="Success Message"> Settings Saved Successfully.!</p>
      )}

    </div>
  )
}

export default OptionsApp