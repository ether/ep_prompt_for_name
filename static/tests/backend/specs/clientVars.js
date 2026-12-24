'use strict';

const assert = require('assert').strict;
const fs = require('fs');
const path = require('path');
const settings = require('ep_etherpad-lite/node/utils/Settings');
const plugin = require('../../../../index');

describe('ep_prompt_for_name clientVars hook', function () {
  const original = settings.ep_prompt_for_name;

  afterEach(async function () {
    settings.ep_prompt_for_name = original;
  });

  it('defaults promptOnLoad to true when the setting is absent', async function () {
    settings.ep_prompt_for_name = undefined;
    const clientVars = plugin.clientVars('clientVars', {});
    assert.strictEqual(clientVars.ep_prompt_for_name.promptOnLoad, true);
  });

  it('defaults promptOnLoad to true when the block has no promptOnLoad', async function () {
    settings.ep_prompt_for_name = {};
    const clientVars = plugin.clientVars('clientVars', {});
    assert.strictEqual(clientVars.ep_prompt_for_name.promptOnLoad, true);
  });

  it('passes promptOnLoad false through', async function () {
    settings.ep_prompt_for_name = {promptOnLoad: false};
    const clientVars = plugin.clientVars('clientVars', {});
    assert.strictEqual(clientVars.ep_prompt_for_name.promptOnLoad, false);
  });

  it('passes promptOnLoad true through', async function () {
    settings.ep_prompt_for_name = {promptOnLoad: true};
    const clientVars = plugin.clientVars('clientVars', {});
    assert.strictEqual(clientVars.ep_prompt_for_name.promptOnLoad, true);
  });
});

describe('ep_prompt_for_name ep.json', function () {
  const epJsonPath = path.join(__dirname, '..', '..', '..', '..', 'ep.json');
  const epJson = JSON.parse(fs.readFileSync(epJsonPath, 'utf8'));
  const part = epJson.parts[0];

  it('registers the clientVars hook on the server side', async function () {
    assert.strictEqual(part.hooks.clientVars, 'ep_prompt_for_name/index');
  });

  it('registers the postAceInit hook on the client side', async function () {
    assert.strictEqual(part.client_hooks.postAceInit, 'ep_prompt_for_name/static/js/index');
  });
});
