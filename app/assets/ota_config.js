// Holly.Ai OTA configuration.
// manifestUrl: public HTTPS URL of update.json (see release_ota.sh / update.example.json).
// Leave empty to disable automatic checks until the URL is configured here or in Eu -> Atualizações.
window.HOLLY_OTA_CONFIG = {
  // Stable OTA endpoint: always points to the manifest asset of the latest release.
  manifestUrl: 'https://github.com/mooNXy7/Holly.AI/releases/latest/download/update.json',
  autoCheck: true,
  checkDelayMs: 1400,
  // Fallback used only when the native bridge does not report a version (e.g. browser preview).
  sourceVersionCode: 14,
  sourceVersionName: '5.4.4'
};
