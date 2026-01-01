chrome.runtime.onInstalled.addListener(()=>{
    chrome.storage.sync.get(['mistralApiKey'], (result)=>{
        if (!result.mistralApiKey){
            chrome.tabs.create({url:"options.html"});
        }
    })
});