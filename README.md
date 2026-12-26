# SWIFT · SWAT+ Input File Tool

[**Download for Windows**](https://github.com/Antony051/swift/releases/latest) · [**Download user manual** (PDF, 25 pages)](docs/SWIFT_2.1_User_Manual.pdf?raw=true) · [Project website](https://swift-hydro.pages.dev/) · [Release history](https://github.com/Antony051/swift/releases) · [Cite SWIFT](#cite-swift)

SWIFT prepares weather files and weather generator (WGN) statistics for SWAT+. Start with a watershed boundary, a list of stations or weather records you already have. Check the data and export the files from one Windows application, without writing code.

> Download **SWIFT.exe** under Assets. The repository archives contain the website and documentation. The 25-page manual includes a worked Robit example.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/grid-night.png">
  <img src="docs/images/grid-day.png" alt="SWIFT 2.1 Station Preview showing a study boundary, 36 selected rainfall grid cells and station coordinates">
</picture>

*Station Preview in SWIFT 2.1. Select individual cells on the map or keep the full grid. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).*

## Where to start in 2.1

| What you have | First step |
| --- | --- |
| A study area without stations | Draw or import a polygon in **Watershed**. Pick a rainfall product and preview the intersecting cells. |
| A station list | Import the coordinates in **Station Data**. Download weather for those locations or supply your own observations. |
| CSV or NetCDF weather records | Load the variables in **Weather Data** and check station matching, units and date coverage. |
| An existing SWAT+ weather folder | Inspect the folder, load the inputs and generate the revised files in a separate output location. |

[Follow the 2.1 quick start](docs/quick-start.md) · [See what changed in 2.1](docs/whats-new.md)

## What you can do

- **Build a consistent weather grid.** Choose MERRA-2, GEOS-IT or IMERG Final rainfall through NASA POWER on AWS. SWIFT samples temperature, wind, dew point and solar radiation at the selected rainfall coordinates.
- **Check data before export.** Inspect rainfall and temperature plots, export the QC audit and review suggested repairs for missing observations.
- **Compare alternatives.** Examine rainfall sources for the same station and period, then compare monthly WGN statistics across runs.
- **Track project revisions.** Compare saved inputs and settings, see what changed between your last two runs, verify output receipts and restore earlier revisions as new drafts.
- **Prepare SWAT+ files.** Choose the simulation period, evapotranspiration method and wet-day threshold, generate weather files and WGN tables, then import them in SWAT+ Editor. Each export includes a citation file with the data sources.

## Run SWIFT on Windows

1. Download **SWIFT.exe** from [Releases](https://github.com/Antony051/swift/releases). Check the version in the release notes.
2. Run the executable on 64-bit Windows with [Microsoft Edge WebView2](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) installed. Python is bundled.
3. Keep an internet connection for map tiles, elevation lookups and online weather downloads.

The 2.1 release is unsigned. Windows may show a publisher warning. Verify where the file came from before running it.

## Example datasets

- [Robit, Ethiopia](https://swat.tamu.edu/software/quick-start/) — SWAT+ example watershed and climate records from the Lake Tana basin.
- [Spain](https://swat.tamu.edu/data/spain/) — precipitation, temperature and weather generator data.

The SWAT team hosts these archives. Extract the files and check formats, dates and units before import.

## Cite SWIFT

Antony Kishoare J (2026). *SWIFT: SWAT+ Input File Tool* (v2.1.0) [Software]. Zenodo. [10.5281/zenodo.19425949](https://doi.org/10.5281/zenodo.19425949)

This DOI covers all versions, so state the version you used. [BibTeX](docs/SWIFT.bib)

For a reproducible study, record the exact build, weather products, dates and processing choices.

## Support and feedback

[Report a problem](https://github.com/Antony051/swift/issues/new/choose) or suggest an improvement. Include the SWIFT version, the workflow step and what you expected. Remove private station coordinates, local paths and personal information from public examples.

## Licence

SWIFT is available under the [MIT License](LICENSE). Please include the copyright and permission notice when sharing copies. Third-party components have their own terms. See the notices in the [release](https://github.com/Antony051/swift/releases/tag/v2.1.0).

This repository distributes the compiled application and public documentation. Application source code is kept private.

## Developers

[Antony Kishoare J](https://www.linkedin.com/in/antonykishoare/) and [Dr. Arunbabu E](https://www.linkedin.com/in/dr-arunbabu-elangovan-120076298/)<br>
Centre for Water Resources, Anna University, Chennai
