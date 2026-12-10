// Stores the last known Firefox version number
let lastVersion = null;

// Gets the current Firefox version number
async function getFirefoxVersion() {
  const info = await browser.runtime.getBrowserInfo();
  return parseInt(info.version.split('.')[0]);
}

// Open the release notes web page
async function openUpdatePage() {
  const version = await getFirefoxVersion();
  const url = `https://www.firefox.com/en-US/firefox/${version}.0/releasenotes/`;
  browser.tabs.create({ url });
}

// On startup check the version number for changes
async function handleStartupVersionCheck() {
  const currentVersion = await getFirefoxVersion();
  const data = await browser.storage.local.get("lastVersion");
  if (data.lastVersion && data.lastVersion !== currentVersion) {
    await openUpdatePage();
  }
  await browser.storage.local.set({ lastVersion: currentVersion });
}

// On installation of add-on check the Firefox version number
browser.runtime.onInstalled.addListener(async (details) => {
  const currentVersion = await getFirefoxVersion();
  await browser.storage.local.set({ lastVersion: currentVersion });
  
  // Check on update of add-on if Firefox has updated
  if (details.reason === 'update') {
    await handleStartupVersionCheck();
  }
});

// On tab creation (browser startup, tab restore)
browser.tabs.onCreated.addListener(async (tab) => {
  const data = await browser.storage.local.get("lastVersion");
  if (data.lastVersion) {
    const currentVersion = await getFirefoxVersion();
    if (data.lastVersion !== currentVersion) {
      await openUpdatePage();
      await browser.storage.local.set({ lastVersion: currentVersion });
    }
  }
});
