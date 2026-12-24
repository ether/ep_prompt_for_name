![Publish Status](https://github.com/ether/ep_prompt_for_name/workflows/Node.js%20Package/badge.svg) [![Backend Tests Status](https://github.com/ether/ep_prompt_for_name/actions/workflows/test-and-release.yml/badge.svg)](https://github.com/ether/ep_prompt_for_name/actions/workflows/test-and-release.yml)

# Asks users without a name to enter one when the pad opens

Only shows if user hasn't already set their name.

By default the user list is opened as soon as the pad has loaded, with the caret
in the name field, so the very first user of a new pad is asked too — not only
the ones who join later. On a new pad this happens after core's one-time "Save
your pad deletion token" dialog has been closed, so only one dialog is shown at
a time. Read-only pads are skipped, because there the name field is disabled.

The prompt appears at most once per page visit: closing it (or getting a name)
stops it from coming back. With `promptOnLoad` turned off the plugin falls back
to the old behaviour and asks 5 seconds after the user stops typing, again at
most once per page visit.

Useful for pads and instances with lots of transient users.

## Settings

Optional. Without a block in `settings.json` the prompt on load is enabled:

```jsonc
{
  "ep_prompt_for_name": {
    // false keeps the old behaviour: prompt 5 seconds after typing stops
    "promptOnLoad": true
  }
}
```

## Installation
Install using ``/admin/plugins`` or ``pnpm run plugins install ep_prompt_for_name``
