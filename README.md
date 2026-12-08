# Nametag Utils
Script to generate camp nametags from a data file.

## Instructions
1. Place `data.csv` in the repo's root directory. The file should have records of the form `name,category,smallGroup,username,password,gamesGroup`.
1. Run `python csv2json.py` to convert `data.csv` to `data.json`. ***Note:** take care not to add `data.csv` or `data.json` to the repo. They should be listed in the `.gitignore` file.*
1. Place any images needed in the `assets/` directory. E.g., camp logo, timetable, duty groups, games group logos.
1. Edit the definitions at the top of `nametags.js` to list team colours, images for games groups and duties for each small group.
1. Run an http server in the root directory. E.g., `python -m http.server -b 127.0.0.1`
1. Browse to wherever your http server is serving, review the nametags, and edit `nametags.js` as required to get the nametags looking how they should for this camp.

## Configuration
You can configure a number of things by editing constants at the top of `nametags.js`. They should be commented or self-explanatory. These include flags to only generate one nametag of each colour as a test, and an array of names to restrict to, in case you need to reprint someone's nametag.

## Files
- `nametags.js` - the main file for generating the nametags.
- `bookcover.js` - used on Ũbertweak Summer 2026 to generate custom camp booklet covers for every person on camp. To use this you need to modify the `mainMobbuleUrl` in  `index.main.js` to point to this instead of `nametags.js`.
- `index.html`, `index.main.js` - mostly boilerplate, but `index.main.js` includes the font loading, so this is where to look if you need to change what fonts are used.
- `css.js`, `loaders.js`, `mithrilx.js`, `style.js` - copied (with permission!) from [talljosh's repo](https://gitlab.com/talljosh/web-helpers). Provides helpers for writing [Mithril.js](https://mithril.js.org/) apps with the CSS code staying close to the view definitions. As stated in the file headers, these files are AGPL licensed. You should always feel free to update these files to newer versions from talljosh's repo if necessary or helpful.
- `libs/mithril.js` - From [here](https://unpkg.com/mithril/mithril.js), included in order to make this repo super-simple to use. MIT licensed.
- `csv2json.py` - helper script to convert CSV data to the JSON format expected by `nametags.js`.
