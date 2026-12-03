export async function checkApiKey(api_key: string): Promise<boolean> {
  const url = `https://api.sncf.com/v1/coverage/sncf/`
  try {
    const res = await fetch(url, {
      headers: {
        Authorization: api_key
      }
    })
    const json = await res.json()
    return res.status === 200 || !!json.regions
  } catch (err) {
    return false
  }
}