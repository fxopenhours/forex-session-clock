# Forex Session Clock

Small open-source library that answers **is the forex market open?** and **which session is active?** using IANA timezones. Daylight saving time is applied automatically.

Live clock: [fxopenhours.com](https://fxopenhours.com/)

## Why this exists

A frozen UTC table is wrong for part of every year. London is 08:00–17:00 local in both winter and summer. New York is 08:00–17:00 local in both winter and summer. This library evaluates those local clocks, then applies the weekly gate: Sunday 17:00 to Friday 17:00 `America/New_York`.

## JavaScript

```js
import { getMarketStatus } from "./src/index.js";

const status = getMarketStatus();
console.log(status.weekOpen, status.active, status.londonNyOverlap);
```

```bash
npm run status
```

## Python

```bash
python python/forex_session_clock.py
```

```python
from python.forex_session_clock import get_market_status
print(get_market_status())
```

No third-party packages. Python 3.9+ needs the standard `zoneinfo` database.

## Session rules used here

| Session | Timezone | Local hours |
| :--- | :--- | :--- |
| Sydney | Australia/Sydney | 07:00–16:00 |
| Tokyo | Asia/Tokyo | 09:00–18:00 |
| London | Europe/London | 08:00–17:00 |
| New York | America/New_York | 08:00–17:00 |

Dataset and DST tables: [forex-market-hours-data](https://github.com/fxopenhours/forex-market-hours-data).

## Disclaimer

Educational clock only. Brokers can quote different hours around holidays and rollover. Not investment advice.

## License

MIT. See [LICENSE](LICENSE).
