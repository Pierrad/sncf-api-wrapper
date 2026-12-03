# sncf-api-wrapper

Fully typed wrapper for the SNCF API.

## Installation

```bash
npm install sncf-api-wrapper
```

## Description

This project propose a wrapper for the SNCF API. It is fully typed and provides a simplified version of the API for the journeys.

Currently, the wrapper only supports the ```journeys``` and ```places``` endpoints.

## Requirements

- API key from SNCF (https://www.digital.sncf.com/startup/api)

## Journeys

The wrapper provides 2 ways to get journeys between two places :  
- Default version that returns the full object without any transformation.
- Simplified version that returns a simplified object containing only the information you might need (departure time, arrival time, duration, delays, train number...).

You can find more details about the API here : https://doc.navitia.io/#journeys

### Default version

```typescript
import { journeys } from 'sncf-api-wrapper';

const res = await journeys('YOUR API KEY', {
  // any parameters from the API documentation (https://doc.navitia.io/#journeys)
})
```

### Simplified version

```typescript
import { simplifiedJourneys } from 'sncf-api-wrapper';

const res = await simplifiedJourneys('YOUR API KEY', {
  // any parameters from the API documentation (https://doc.navitia.io/#journeys)
})
```

Each simplified journey has `durationSeconds` and `co2Grams`. Each section is a train ride (`public_transport` only, walks and waits are left out) with:

- `train`: `commercialMode`, `network`, `code` (line, e.g. `K6`), `name`, `color`, `textColor`, `number` (e.g. `17639`), `headsign`, `direction`
- `realtime`: `true` when the times come from real-time data
- `departureDelayMinutes` / `arrivalDelayMinutes`: signed delay in minutes (`null` without a scheduled time)
- `stops`: every stop with `name`, `departureTime`, `baseDepartureTime`, `arrivalTime`, `baseArrivalTime`
- `co2Grams`

## Places

You can find more details about the API here : https://doc.navitia.io/#places

```typescript
import { places } from 'sncf-api-wrapper';

const res = await places('YOUR API KEY', {
  // any parameters from the API documentation (https://doc.navitia.io/#places)
})
```

## API key check

```typescript
import { checkApiKey } from 'sncf-api-wrapper';

const valid = await checkApiKey('YOUR API KEY') // true or false
```

## Errors

`journeys`, `simplifiedJourneys` and `places` reject with a `SncfApiError` when the API answers with an error:

- `status`: the HTTP status (`401` for an invalid key)
- `id`: the Navitia error id when there is one (`unknown_object` for an unknown station, `no_solution` when no journey matches)
- `message`: the API message

A network failure rejects with a plain `Error`.

```typescript
import { simplifiedJourneys, SncfApiError } from 'sncf-api-wrapper';

try {
  await simplifiedJourneys('YOUR API KEY', { from, to })
} catch (e) {
  if (e instanceof SncfApiError && e.status === 401) {
    // invalid key
  }
}
```
