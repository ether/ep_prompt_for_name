'use strict';

// Sends the plugin configuration to the client. The settings block is read here,
// at hook time, so that changes in settings.json are picked up without a restart.
exports.clientVars = () => {
  const settings = require('ep_etherpad-lite/node/utils/Settings');
  const config = settings.ep_prompt_for_name || {};
  return {ep_prompt_for_name: {promptOnLoad: config.promptOnLoad !== false}};
};
