browser.contextMenus.create({
  id: "define-word",
  title: "Define '%s'",
  contexts: ["selection"]
});

browser.contextMenus.onClicked.addListener((info)=>{
  if (info.menuItemId==="define-word") {
    browser.storage.local.set({selectedWord: info.selectionText})
    .then(()=>{browser.browserAction.openPopup(); });
  }
});