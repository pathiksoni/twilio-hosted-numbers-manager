/**
 * Runtime helper for loading assets in Twilio Serverless
 */

function getAsset(filename) {
  // Remove .private from filename for path
  const assetName = filename.replace('.private.js', '.js').replace('.private.json', '.json');

  try {
    // Try with Runtime.getAssets() first (newer style)
    if (typeof Runtime !== 'undefined' && Runtime.getAssets) {
      const assets = Runtime.getAssets();
      const asset = assets[`/${assetName}`];
      if (asset && asset.path) {
        return require(asset.path);
      }
    }

    // Fallback to direct require (older style)
    return require(Runtime.getAssets()[`/${assetName}`].path);
  } catch (error) {
    // Final fallback - try relative path
    return require(`./${filename}`);
  }
}

module.exports = {
  getAsset
};
