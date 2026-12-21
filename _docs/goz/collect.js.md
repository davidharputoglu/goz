<!-- METADATA: {"source_path": "goz/collect.js", "source_sha": "68fc15e32e3b4f12afdadb3fa7199cc88c2a387b", "extraction_quality": "structural", "model": "gpt-5-mini", "generated_at": "2026-12-21T22:01:56Z", "doc_type": "file"} -->
<details>
<summary>Documentation Metadata (click to expand)</summary>

```json
{
  "doc_type": "file_overview",
  "file_path": "goz/collect.js",
  "source_hash": "2df2ccfcd035517d231b156d01fe28a51372a33543bb40c11f1fa54ecf3f03ee",
  "last_updated": "2026-12-21T22:01:51.524410+00:00",
  "git_sha": "68fc15e32e3b4f12afdadb3fa7199cc88c2a387b",
  "tokens_used": 2297,
  "complexity_score": 3,
  "estimated_review_time_minutes": 16,
  "external_dependencies": []
}
```

</details>

[Documentation Home](../README.md) > [goz](./README.md) > **collect**

---

# collect.js

> **File:** `goz/collect.js`

![Complexity: Low](https://img.shields.io/badge/Complexity-Low-green) ![Review Time: 16min](https://img.shields.io/badge/Review_Time-16min-blue)

## 📑 Table of Contents


- [Overview](#overview)
- [Dependencies](#dependencies)
- [Architecture Notes](#architecture-notes)
- [Maintenance Notes](#maintenance-notes)
- [Functions and Classes](#functions-and-classes)

---

## Overview

This module gathers data points observable by fingerprinting scripts and produces structured results suitable for analysis. Each exported function returns or contributes to objects with the shape { label, value, risk }, where risk is an integer from 0 to 3 indicating how discriminating the data point is (0 = common/shared, 3 = highly discriminating). The module exposes asynchronous utilities for computing SHA-256 hashes and for running a complete scan over available probe points, as well as a function to assemble QA-style result objects from collected inputs.

The provided functions include an async sha256Hex helper for producing hex-encoded SHA-256 digests, buildQaResults for constructing the QA-formatted results from raw measurements, and an async runFullScan that orchestrates a full collection pass and returns the assembled results. Overall, the file focuses on data collection, deterministic hashing, and packaging of fingerprinting-relevant measurements with an associated privacy risk score.

## Dependencies

No dependencies identified.

## 📁 Directory

This file is part of the **goz** directory. View the [directory index](./README.md) to see all files in this module.

## Architecture Notes

- exports async functions for IO-bound or CPU-bound tasks
- produces structured result objects with a consistent { label, value, risk } schema
- includes a cryptographic hashing helper (SHA-256) for deterministic fingerprints

## Maintenance Notes

- Compute SHA-256 hashes of inputs and return them as hex strings (sha256Hex).
- Assemble collected measurements into QA-formatted result objects (buildQaResults).
- Perform a complete, asynchronous collection scan and return structured results (runFullScan).
- Ensure every returned measurement object follows the { label, value, risk } contract with risk in the 0..3 range.


---

## Functions and Classes


### sha256Hex

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def sha256Hex(str):
```

#### Description

Compute the SHA-256 cryptographic hash of the given input string and return the digest encoded as a lowercase hexadecimal string.

The function is asynchronous and performs the hashing operation (e.g., using Web Crypto or another async API) before returning the hex representation.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `str` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### buildQaResults

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def buildQaResults(results, fingerprintHash):
```

#### Description

Constructs a structured QA results object from the provided results and an associated fingerprint hash.

It uses an inner helper function add to accumulate or attach individual result entries into the final structure.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `results` | `Unknown` | ✅ | — |
| `fingerprintHash` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### add

![Type: Sync](https://img.shields.io/badge/Type-Sync-green)

#### Signature

```javascript
def add(question, verdict, answer):
```

#### Description

Adds a new entry composed of a question, its verdict, and the corresponding answer into the module's collection.

It associates the provided question, verdict, and answer together for later retrieval or aggregation.

#### Parameters

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `question` | `Unknown` | ✅ | — |
| `verdict` | `Unknown` | ✅ | — |
| `answer` | `Unknown` | ✅ | — |

#### Complexity

Not analyzed

---



### runFullScan

![Type: Async](https://img.shields.io/badge/Type-Async-blue)

#### Signature

```javascript
async def runFullScan():
```

#### Description

Performs a complete, asynchronous collection/scan operation for the module — coordinating whatever internal steps are required to run a full scan from start to finish.

It encapsulates the end-to-end workflow to gather whatever data the goz/collect subsystem is responsible for.

#### Complexity

Not analyzed

---



---

## Navigation

**↑ Parent Directory:** [Go up](./README.md)

---

*This documentation was automatically generated by AI ([Woden DocBot](https://github.com/marketplace/ai-document-creator)) and may contain errors. It is the responsibility of the user to validate the accuracy and completeness of this documentation.*
