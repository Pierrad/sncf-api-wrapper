jest.mock('node-fetch');

const fetch = require('node-fetch');
const { Response, Headers } = jest.requireActual('node-fetch');

import journeysMock  from '../../data/journey_with_disruption.json';
import directMock from '../../data/journeys_direct.json';
import transferMock from '../../data/journeys_transfer.json';
import { SimplifiedJourney } from 'src/types';
import { journeys, simplifiedJourneys } from '../../src/journeys'

const ResponseInit = {
  status: 200,
  statusText: 'OK',
  headers: new Headers({
    'Content-Type': 'application/json',
    Accept: '*/*',
  }),
};

describe('test journeys', () => {
  it('should return journeys', async () => {
    fetch.mockReturnValue(Promise.resolve(new Response(JSON.stringify(journeysMock), ResponseInit)));

    const res = await journeys('api_key', {
      from: 'stop_area:OCE:SA:87686006',
      to: 'stop_area:OCE:SA:87686006',
    })
  
    expect(res).toEqual(journeysMock.journeys)
  })

  it('should return simplified journeys', async () => {
    fetch.mockReturnValue(Promise.resolve(new Response(JSON.stringify(journeysMock), ResponseInit)));

    const res: SimplifiedJourney[] = await simplifiedJourneys('api_key', {
      from: 'stop_area:OCE:SA:87686006',
      to: 'stop_area:OCE:SA:87686006',
    })
  
    expect(res.length).toEqual(journeysMock.journeys.length)
    expect(res[0]?.sections.length).toEqual(journeysMock.journeys[0]!.sections.filter((s) => s.type === 'public_transport').length)
    expect(res[0]?.sections[0]?.disruptions?.length).toEqual(1)
  })

  it('exposes train, realtime, stops and co2 from the API', async () => {
    fetch.mockReturnValue(Promise.resolve(new Response(JSON.stringify(directMock), ResponseInit)));
    const res = await simplifiedJourneys('api_key', { from: 'a', to: 'b' })
    const pt: any = directMock.journeys[0]!.sections.find((s) => s.type === 'public_transport')
    const s = res[0]!.sections[0]!
    expect(s.train?.number).toBe(pt.display_informations.trip_short_name)
    expect(s.train?.code).toBe(pt.display_informations.code)
    expect(s.train?.color).toBe(pt.display_informations.color)
    expect(s.train?.textColor).toBe(pt.display_informations.text_color)
    expect(s.train?.commercialMode).toBe(pt.display_informations.commercial_mode)
    expect(s.realtime).toBe(pt.data_freshness === 'realtime')
    expect(s.stops.length).toBe(pt.stop_date_times.length)
    expect(s.stops[0]!.name).toBe(pt.stop_date_times[0].stop_point.name)
    expect(s.co2Grams).toBe(pt.co2_emission.value)
    expect(res[0]!.co2Grams).toBe(directMock.journeys[0]!.co2_emission.value)
    expect(res[0]!.durationSeconds).toBe(directMock.journeys[0]!.duration)
  })

  it('computes signed delays in minutes', async () => {
    const copy = JSON.parse(JSON.stringify(directMock))
    const pt = copy.journeys[0].sections.find((s: any) => s.type === 'public_transport')
    pt.base_departure_date_time = '20261203T171200'
    pt.departure_date_time = '20261203T172000'
    pt.base_arrival_date_time = '20261203T183500'
    pt.arrival_date_time = '20261203T183300'
    fetch.mockReturnValue(Promise.resolve(new Response(JSON.stringify(copy), ResponseInit)));
    const s = (await simplifiedJourneys('api_key', { from: 'a', to: 'b' }))[0]!.sections[0]!
    expect(s.departureDelayMinutes).toBe(8)
    expect(s.arrivalDelayMinutes).toBe(-2)
  })

  it('has no delay without a scheduled time', async () => {
    const copy = JSON.parse(JSON.stringify(directMock))
    const pt = copy.journeys[0].sections.find((s: any) => s.type === 'public_transport')
    delete pt.base_departure_date_time
    delete pt.base_arrival_date_time
    fetch.mockReturnValue(Promise.resolve(new Response(JSON.stringify(copy), ResponseInit)));
    const s = (await simplifiedJourneys('api_key', { from: 'a', to: 'b' }))[0]!.sections[0]!
    expect(s.departureDelayMinutes).toBeNull()
    expect(s.arrivalDelayMinutes).toBeNull()
  })

  it('keeps every public_transport section of a journey with a transfer', async () => {
    fetch.mockReturnValue(Promise.resolve(new Response(JSON.stringify(transferMock), ResponseInit)));
    const res = await simplifiedJourneys('api_key', { from: 'a', to: 'b' })
    expect(res[0]!.sections.length).toBe(transferMock.journeys[0]!.sections.filter((s) => s.type === 'public_transport').length)
    expect(res[0]!.sections.map((s) => s.train?.number)).toEqual(
      transferMock.journeys[0]!.sections.filter((s) => s.type === 'public_transport').map((s: any) => s.display_informations.trip_short_name))
  })
})
