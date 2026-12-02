# chatgpt-bridge

Where Claude's jobs for ChatGPT/Codex (your ChatGPT Plus plan) happen. The bridge is the global skill
`codex-bridge` (`C:\Users\Lenovo\.claude\skills\codex-bridge\scripts\cx.py`); this folder holds the work and the logs.

```
chatgpt-bridge/
  jobs/<date>_<time>_<title>/   Codex works here when no project folder is given; images land here
  logs/jobs.jsonl               one line per job: prompt, model, status, time taken, images, usage, error
  logs/runs/<date>_<time>_<title>.log   full readable log of each job (every progress line)
  LESSONS.md                    mistakes found and how they were fixed; Claude reads it before jobs
  samples/                      test images from the first runs
```

Quick look at the logs (from any terminal):

```
python -I C:\Users\Lenovo\.claude\skills\codex-bridge\scripts\cx.py log            # last 10 jobs + totals
python -I C:\Users\Lenovo\.claude\skills\codex-bridge\scripts\cx.py log --failed   # only the ones that went wrong
```

## What still sits on C:

- `C:\Users\Lenovo\.codex\sessions\` - Codex's own record of every thread (the ChatGPT app reads it for its sidebar).
  Image jobs are big here (about 8 MB per image, because the image is stored inside the record).
- Generated images are MOVED off C: into the job folder after each job, so they do not pile up there.
