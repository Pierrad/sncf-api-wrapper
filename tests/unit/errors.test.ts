jest.mock('node-fetch');

const fetch = require('node-fetch');
const { Response, Headers } = jest.requireActual('node-fetch');

import error401 from '../../data/error_401.json';
import errorUnknownObject from '../../data/error_unknown_object.json';
import errorNoSolution from '../../data/error_no_solution.json';
import { journeys, simplifiedJourneys } from '../../src/journeys'
import { places } from '../../src/places'
import { SncfApiError } from '../../src/errors'

const params = { from: 'stop_area:SNCF:87686006', to: 'stop_area:SNCF:87747006' }

function respondWith(fixture: { status: number, body: unknown }) {
  fetch.mockReturnValue(Promise.resolve(new Response(JSON.stringify(fixture.body), {
    status: fixture.status,
    headers: new Headers({ 'Content-Type': 'application/json' }),
  })));
}

describe('API errors', () => {
  it('journeys rejects with status 401 on invalid key', async () => {
    respondWith(error401)
    await expect(journeys('k', params)).rejects.toMatchObject({ name: 'SncfApiError', status: 401 })
  })

  it('simplifiedJourneys rejects with unknown_object on old station ids', async () => {
    respondWith(errorUnknownObject)
    await expect(simplifiedJourneys('k', params)).rejects.toMatchObject({ status: 404, id: 'unknown_object' })
  })

  it('simplifiedJourneys rejects with no_solution even when the status is 200', async () => {
    respondWith(errorNoSolution)
    await expect(simplifiedJourneys('k', params)).rejects.toMatchObject({ status: 200, id: 'no_solution', message: 'no solution found for this journey' })
  })

  it('places rejects with status 401 on invalid key', async () => {
    respondWith(error401)
    await expect(places('k', { q: 'Lyon' })).rejects.toBeInstanceOf(SncfApiError)
  })

  it('keeps the generic error when the network fails', async () => {
    fetch.mockReturnValue(Promise.reject(new Error('ECONNRESET')))
    await expect(journeys('k', params)).rejects.toThrow('Error while fetching journeys')
  })
})
