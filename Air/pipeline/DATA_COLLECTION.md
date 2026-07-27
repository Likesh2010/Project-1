# Hourly Data Collection (optional)

Separate from `run_pipeline.py` (which produces the dataset the live site
serves), this is an optional long-running scheduler that collects and
archives raw CPCB + industry data every hour, for historical trend analysis.
It doesn't publish to `web/data/` — it's for your own offline analysis.

## Quick start

```bash
cd pipeline
pip install -r requirements.txt
cp .env.example .env   # add your CPCB_API_KEY
python data_collector.py
```

This will:
1. Create `data/collected/` and `logs/` if they don't exist
2. Run one collection immediately
3. Schedule a new collection every hour
4. Log status to the console and to `logs/data_collector.log`

Press `Ctrl+C` to stop.

## Where data ends up

| Location | Contents |
|---|---|
| `data/collected/by_city/<city>.csv` | One growing CSV per city, every record ever collected |
| `data/collected/aggregated/` | Timestamped snapshots from each hourly run |
| `data/collected/hourly_archives/YYYY/MM/DD/` | Full daily archive, organized by date |
| `logs/data_collector.log` | Execution logs |

## Querying collected data

```bash
cd pipeline
python query_data.py
```

Interactive menu:
```
1. List cities       - show all cities with collected data
2. City data          - latest records for a city
3. City stats         - min/max/mean PM2.5 & PM10 for a city
4. Compare            - compare multiple cities side by side
5. Statistics         - overall collection stats
6. Exit
```

## Managing storage

`manage_data.py` handles archiving/cleanup of old collected data so
`data/collected/` doesn't grow unbounded:

```bash
python manage_data.py
```

## Notes

- This is independent of the live site — it does not feed
  `web/data/results.json`. If you want collected historical data to inform
  the published dataset, that would need new glue code between
  `data/collected/` and `run_pipeline.py`; currently they're separate.
- Requires `apscheduler` and `pytz` (already in `requirements.txt`).
