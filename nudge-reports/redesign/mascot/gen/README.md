# Hooded ghost · image handoff

The five job folders contain 37 PNGs. Use the images in those folders for placement and the larger drawings in `originals` for tracing fine details. The files in `previews` show the assets on a light background, in filename order.

## Source

The user supplied the project reference at `D:\cluade-animations\nudge-reports\redesign\mascot\reference-sheet.png`. The brief did not identify the original artist, owner or license. Confirm the source and permission to publish the character before release. The new drawings are based on that sheet.

## Using the artwork

- **A-master** contains the handless neutral drawing. Use the full 1254 × 1254 transparent canvas as the common coordinate system.
- **B-poses** contains nine flattened PNGs. Switch them at the same origin without trimming. The built-in image generator introduced small shifts, so the final composites reuse the master hood, body and tail. The visible changes are confined to the expression and hands. Curious and Thinking share the same chin mitten. The head stays fixed. No punctuation or spark lines are baked in.
- **D-hands** and **E-wardrobe** contain centered assets on matching 1254 × 1254 canvases. Their sizes are estimated from the master. Move them into position for each pose. Hats may extend above the master canvas, so allow space on the stage. Separate the back and front of the scarf, lei and swim ring when layering them around the body.
- **F-plates** contains three opaque 1536 × 1024 backgrounds. Crop 80 pixels each from the top and bottom for 1536 × 864. The left 40% stays clear.

The SVG rig, anchors, pose table and animation are the next phase for Claude. The generation prompts are in [prompts.md](prompts.md).
