#!/bin/bash
# Captures real SNCF API responses as test fixtures. The API key is read silently and never stored.
read -rsp "SNCF API key: " SNCF_KEY; echo
export SNCF_KEY
cd "$(dirname "$0")/.." && node --input-type=module - <<'EOF'
import { writeFileSync } from "node:fs";
const BASE = "https://api.sncf.com/v1/coverage/sncf/journeys?disable_geojson=true&";
const LYON = "stop_area:SNC:FR::LMU:6af3bc70-cb0a-11e8-8bfa-f784c1c7c611:";
const GRENOBLE = "stop_area:SNC:FR::LMO:6ce82120-5c1a-11ec-b0c0-b5d8f52b4a40:";
const PARIS = "stop_area:IDFM:73626";
const get = async (q, key = process.env.SNCF_KEY) => {
  const r = await fetch(BASE + q, { headers: { Authorization: key } });
  return { status: r.status, body: await r.json() };
};
const save = (file, data) => { writeFileSync(`data/${file}`, JSON.stringify(data, null, 2)); console.log(file, data.status ?? "ok"); };
save("journeys_direct.json", (await get(`from=${LYON}&to=${GRENOBLE}&count=3&data_freshness=realtime`)).body);
save("journeys_transfer.json", (await get(`from=${LYON}&to=${GRENOBLE}&count=2&min_nb_transfers=1&data_freshness=realtime`)).body);
save("error_401.json", await get(`from=${LYON}&to=${GRENOBLE}`, "invalid-key"));
save("error_unknown_object.json", await get(`from=stop_area:SNCF:87686006&to=${GRENOBLE}`));
save("error_no_solution.json", await get(`from=${PARIS}&to=${LYON}&max_duration=60`));
EOF
