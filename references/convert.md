# Convert an asset or dataset

Choose conversion when the useful information already exists and the project needs it in a different form. [Match a reference](match.md) when the target defines appearance. [Generate](generate.md) when the project needs new material from rules.

## Start at the destination

Read the code that opens the result or inspect an accepted example. Check only the constraints that affect this conversion. For an image, these might be dimensions, transparency, color profile and file size. For data, check the schema, units, ordering, precision and treatment of missing values. A filename alone rarely defines the format.

Use a direct export for a clear one-off job. Prefer the project's existing importer or a small repeatable transform for batches or likely revisions. Add a preview when someone needs to judge a crop, mapping or other lossy choice. Keep the original intact and write only the requested output.

## Work one example by hand

Suppose the source records seconds and the animation reader expects whole milliseconds. A source row contains the following values.

```csv
label,start,duration
ring,0.5,0.25
```

The reader takes an identifier and two endpoints. Map the unique label to the identifier. Multiply the start by 1,000 and compute the end from the original start plus duration before rounding either endpoint.

```json
{"id":"ring","startMs":500,"endMs":750}
```

The duration is still recoverable by subtraction. If the source allows fractions of a millisecond, follow the reader’s precision policy and flag any lost timing. For ambiguous units, duplicate IDs or a missing duration, identify the affected rows. Resolve the issue from the project or ask for the missing decision before producing a misleading result.

## Verify the handoff

- Test a representative input, a boundary and a malformed case when writing a transform. Make rejected rows and omissions visible. Avoid partial output unless requested.
- Check the result in its intended reader. For the example, verify that the ring begins at 500 ms and lasts 250 ms. For artwork, inspect the exported dimensions and edges on the actual background.
- For repeat use, retain the mapping or command and compare two runs on the same input. Report the destination, any changes in fidelity and anything you couldn't verify.

An export can end the task. Follow [save and apply](save-and-apply.md) if the request also changes a product file or connects the result to the live view.
