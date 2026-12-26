# SWIFT 2.1 quick start

[Back to SWIFT](../README.md) · [Changes in 2.1](whats-new.md)

This guide accompanies the 2.1 release. [Download the illustrated user manual (PDF)](SWIFT_2.1_User_Manual.pdf?raw=true).

## 1. Save a project

Choose **New Project**, give it a name and choose a folder. Save a project if you want to compare runs or restore revisions. For a one-off inspection, choose **Continue without a project**. The **Next** line under each page title suggests the following step.

## 2. Choose a starting point

### Study boundary

Draw the study area or import an existing polygon in **Watershed**. For a precise basin, use a previously delineated outline. Open **Weather Sources**, choose the rainfall source and preview its grid.

| Rainfall product | Latitude × longitude | Earliest selectable daily year |
| --- | --- | --- |
| MERRA-2 | 0.5° × 0.625° | 1981 |
| GEOS-IT | 0.5° × 0.625° | 2020 |
| IMERG Final | 0.1° × 0.1° | 1998 |

Review **Station Preview** before accepting. A cell can intersect the polygon even if its centre falls outside. Select the cells you need and choose **Use previewed stations**.

### Existing stations or weather files

Use a station CSV with columns **id, name, lat, lon, elev**. Check coordinates and elevations before proceeding. Import rainfall, daily maximum temperature and daily minimum temperature or download them for the station locations. For an existing SWAT+ folder, inspect its contents first and use a separate output directory.

## 3. Verify the inputs

For direct AWS acquisition, daily records use UTC days. Check the day boundary when comparing station observations. Solar coverage begins in 1984. Available dates vary by product and time step.

When grids differ, interpolating to the rainfall coordinates preserves alignment. It cannot recover finer spatial detail than the source contains.

Use **Visualizer** and **QC Audit** to check gaps, extremes and temperature ranges. Keep original observations and review each proposed repair under **Data Mending**. Save the audit CSV for your records.

## 4. Generate and inspect the files

Choose dates and the evapotranspiration method in **Settings**. A day counts as wet from 1 mm of rain. To use another threshold, open **Rainfall method**. Open **Generate Output** and choose **Generate files**. Review the completion message and save the output location. Import the WGN tables and observed weather into SWAT+ Editor. Check station assignments and simulation dates before running the model.

## 5. Compare a second run

Change one setting and generate again. The **Changes** tab under **Generate Output** compares the last two runs. For any other pair, open **Run History**, select two runs and choose **Compare**. Use **Verify receipt** to check output files. **Restore revision** opens an earlier setup as a new draft.
