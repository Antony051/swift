# What’s new in SWIFT 2.1

[Back to SWIFT](../README.md) · [Quick start](quick-start.md)

Version 2.1 makes the 2.0 workflow easier to follow. Projects saved in 2.0 open in 2.1.

| Task | Changed in 2.1 |
| --- | --- |
| Find the next step | A **Next** line under each page title names the following step and links to it. |
| Compare runs | The **Changes** tab shows what you changed since the last run, and how the last two runs differ. It also works without a project until you close SWIFT. |
| Replace weather files | One dialog lists the files a download would replace. Tick those to replace, or keep them all. NetCDF import shows the same information in a **Replaces** column. |
| Cite an export | Each export includes `swift-citation.txt` with the software citation, a draft methods paragraph and the source of each variable. |
| Set the wet-day threshold | Choose how much rain makes a wet day under **Settings → Rainfall method**. The default is 1 mm. Enter 0 to count any rain, or any value up to 10 mm. It sets the wet days per month and the wet-day probabilities. Daily files and rainfall amounts don’t change. |
| Read the interface | Larger small text, clearer labels and icons, and plainer messages. **Generate & Output** is now **Generate Output**. |

The wet-day threshold was added to 2.1.0 later on 26 December 2026. If **Settings → Rainfall method** doesn’t show it, download SWIFT.exe again. The default gives the same weather files and statistics as the first 2.1.0 file.

When you compare SWIFT with another weather generator, use the same threshold. Some tools count any rain as a wet day.

## Added in SWIFT 2.0

The 2.0 release extended the CSV workflow with spatial data selection, diagnostics and project history.

| Task | Added in the 2.0 workflow |
| --- | --- |
| Start without a station file | Import or draw a study boundary, review rainfall cells on a map and export station metadata. |
| Acquire weather | Read shared NASA POWER data blocks directly from AWS and sample other weather variables at the rainfall coordinates. |
| Reuse prepared data | Import NetCDF datasets and inspect existing SWAT+ weather folders. |
| Check missing observations | Preview estimates from nearby stations or from observations across space and time. |
| Evaluate alternatives | Compare rainfall series and monthly weather generator statistics. |
| Revisit decisions | Save runs, compare settings and inputs, verify receipts and restore project revisions. |
| Adjust the interface | Switch between light and dark mode. |

## Moving from an earlier release

Keep your original files. Start a new project, try one representative period and compare the outputs before replacing any model inputs. Earlier downloads remain in the [release archive](https://github.com/Antony051/swift/releases).
