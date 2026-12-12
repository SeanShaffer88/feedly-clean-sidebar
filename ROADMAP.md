# Feedly Clean Sidebar roadmap

## Current state

This userscript hides five selected sidebar shortcuts and upgrade prompts. Version 1.1.0 hides matching items instead of deleting them, so Feedly can continue to manage the page. See the [installation and usage guide](README.md).

## Next checks

- After a Feedly layout change, check the first page load, folder switches, the article reader, and prompts that appear later.
- Keep matching rules narrow. Do not hide articles, reading controls, or items that merely contain words such as "Search" or "Upgrade."
- Verify a failed match leaves Feedly usable, and that disabling the script and reloading brings back hidden items. Record the browser and userscript manager used for the check.
