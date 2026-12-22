# Community events

Hackathons, competitions, funding calls and accelerator deadlines added by people. They show up on the [Hackathons & calls](https://yigitmeteozcan.github.io/startups/events.html) page and in [`data/events.json`](../data/events.json) after the next update (a few hours).

**Easiest:** [open an issue](https://github.com/yigitmeteozcan/startups/issues/new?template=add-event.yml).

**With a pull request:** add an entry to [`events.json`](events.json):

```json
{
  "type": "hackathon",
  "name": "Example Hack 2027",
  "url": "https://example.com",
  "start": "2027-03-14",
  "end": "2027-03-15",
  "mode": "in-person",
  "city": "Istanbul",
  "country": "Turkey",
  "summary": "One line about it."
}
```

| Field | |
|---|---|
| `type` | `hackathon`, `competition`, `funding-call` or `accelerator` |
| `name`, `url` | Required. Link to the organiser's own page |
| `mode` | `online`, `in-person` or `hybrid` |
| `start`, `end`, `deadline` | `YYYY-MM-DD`. A start date or a deadline is required |
| `city`, `country`, `summary`, `audience`, `budgetEur` | Optional |

Please add only events you can link to on the organiser's own page, and don't copy listings from sites that forbid it (Devpost and MLH do). `npm test` checks the file.

# Community projects

Hackathon winners and finalists that GitHub's search can't find go on the [Early projects](https://yigitmeteozcan.github.io/startups/projects.html) page through [`projects.json`](projects.json).

**Easiest:** [open an issue](https://github.com/yigitmeteozcan/startups/issues/new?template=add-project.yml), also for a whole list of finalists.

**With a pull request:** add an entry under `projects`:

```json
{
  "name": "Example",
  "url": "https://example.com",
  "event": "Example Hack 2027",
  "result": "winner",
  "date": "2027-03-15",
  "summary": "One line about it."
}
```

`result` is `winner`, `podium` (2nd or 3rd place), `finalist` or `took-part`; `site` is optional. Link to a public page of the project or the organiser, and leave out email addresses and phone numbers. To take a project off the list, add its GitHub link under `hide`.
