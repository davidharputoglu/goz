<!-- METADATA: {"source_path": "goz/popup.js", "source_sha": "d5eedc0a385b81f052897c247de8a57dae581215", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-21T22:01:56Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "goz/popup.js",
  "source_hash": "74a61a675c9b0f1a5b3c3c5a510fcc01b188b04f96f1c5c9b198c5b5f06f882d",
  "last_updated": "2026-12-21T22:01:56.773215+00:00",
  "git_sha": "d5eedc0a385b81f052897c247de8a57dae581215",
  "tokens_used": 3162,
  "complexity_score": 2,
  "estimated_review_time_minutes": 10,
  "external_dependencies": []
}
```

</details>

[Documentation Home](../README.md) > [goz](./README.md) > **popup**

---

# popup.js

> **File:** `goz/popup.js`

![Complexity: Low](https://img.shields.io/badge/Complexity-Low-green) ![Review Time: 10min](https://img.shields.io/badge/Review_Time-10min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [Maintenance Notes](#maintenance-notes)
- [Functions and Classes](#functions-and-classes)

---

## Overview

popup.js manages the user-visible popup that displays the results of a scan and a network panel showing what the server sees. The module exposes a handful of functions for generating a risk badge, rendering scan results into the popup UI, updating status text, performing an asynchronous analysis, and loading network information asynchronously for the network panel. It also wires up several DOM buttons to refresh, copy, export CSV, refresh the network panel, and reset the network view.

The file focuses on UI logic: formatting and injecting scan results into the popup, reflecting status updates, and fetching network-related data to populate the network panel. Two functions are asynchronous (analyze and loadNetwork), indicating that the module performs network or background operations before updating the popup UI, while the synchronous functions handle rendering and UI state changes.

## Dependencies

No dependencies identified.

## 📁 Directory

This file is part of the **goz** directory. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- Contains asynchronous functions (analyze and loadNetwork) for background or network operations
- Direct DOM event registrations for UI buttons (getElementById for refresh, copy, CSV, net-refresh, net-reset)
- Separation between rendering/state functions (render, setStatus) and data-fetching functions (analyze, loadNetwork)

## Maintenance Notes

- Generate a visual risk badge for a given scan result (riskBadge).
- Render scan results and related information into the popup UI (render).
- Update the popup's status text and visual state (setStatus).
- Perform an asynchronous analysis operation that retrieves or computes scan results (analyze).
- Load network information asynchronously for the network panel and populate that view (loadNetwork).


---

## Registered at Module Level

- `document.getElementById("btn-refresh")`
- `document.getElementById("btn-copy")`
- `document.getElementById("btn-csv")`
- `document.getElementById("btn-net-refresh")`
- `document.getElementById("btn-net-reset")`



---

## Functions and Classes


### riskBadge

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def riskBadge(risk):
```

#### Description

Generate or produce a visual badge representing a given risk level for use in the popup UI.

The function maps the provided risk value to an appropriate badge (styling/text) that can be displayed in the extension popup.


Returns a DOM element (badge) or markup that visually represents the provided risk value for insertion into the popup UI.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `risk` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### render

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def render(data):
```

#### Description

Render the popup UI using the provided data by updating DOM elements inside goz/popup.js.

It takes the input data and populates or refreshes the popup's visible content so the popup reflects the current state.


data is an object or value containing the content or state used to populate the popup UI (e.g., text, flags, lists, or other fields that determine what the popup shows). The function reads this input and maps its properties to DOM updates.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `data` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### setStatus

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def setStatus(text, ok):
```

#### Description

Updates the popup's status display using the provided text and a flag indicating success or failure.

It sets the visible status message and applies styling or indicators based on the ok boolean.


text is the message to show in the popup status area; ok is a boolean that determines whether the status should be treated as a success (true) or an error/neutral state (false), typically affecting styling.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `text` | `Unknown` | ✅ | — |
| `ok` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### analyze

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def analyze():
```

#### Description

Asynchronously performs an analysis routine when invoked from the popup context.

It runs the function's internal analysis workflow and completes once that workflow finishes.


Returns a Promise that resolves when the asynchronous analysis operation has completed.

#### Complexity

Not analyzed

---



### loadNetwork

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def loadNetwork():
```

#### Description

Populate and manage the network panel in the popup UI to show what the server sees.

It gathers and displays network-related information (what the server receives) and contains a nested helper function add to append entries to that panel.

#### Complexity

Not analyzed

---



### add

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def add(label, value, hint):
```

#### Description

Adds a new item or field to the popup UI, using the provided label text, associated value, and an optional hint to display additional information.

It constructs and inserts the necessary DOM elements or data representation within the popup in goz/popup.js.


label is the displayed text for the new popup entry, value is the data or payload associated with that entry, and hint is an optional auxiliary string shown to provide extra context or guidance for the entry.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `label` | `Unknown` | ✅ | — |
| `value` | `Unknown` | ✅ | — |
| `hint` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



---

## Navigation

**↑ Parent Directory:** [Go up](./README.md)

---

*This documentation was automatically generated by AI ([Woden DocBot](https://github.com/marketplace/ai-document-creator)) and may contain errors. It is the responsibility of the user to validate the accuracy and completeness of this documentation.*
