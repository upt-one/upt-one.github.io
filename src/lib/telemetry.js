// usage events to application insights (#48, docs/development.md § usage events). plain js that reads
// no build config, so either front end and node can load it. nothing is sent or stored until start()
// gets a good connection string, and nothing in here may throw: the page never waits on it.
let target

// two random numbers, not made from anything about the person. the user one stays in this browser so
// a return visit can be told from a new one, the session one lasts until the page is reloaded.
const browserId = () => {
  const id = crypto.randomUUID()
  try {
    return (localStorage['kpi-telemetry-browser'] ??= id)
  } catch {
    return id
  }
}

export const start = (connectionString = '') => {
  target = undefined
  // msal renews a sign-in by loading this page in a hidden frame. that isn't a visit
  if (globalThis.top !== globalThis.self) return
  try {
    const { InstrumentationKey: iKey, IngestionEndpoint } = Object.fromEntries(connectionString.split(';').map((x) => x.split('=')))
    if (!iKey) return
    target = {
      iKey,
      url: new URL('v2/track', IngestionEndpoint).href,
      tags: {
        'ai.cloud.role': 'kpi-dashboard',
        'ai.user.id': browserId(),
        'ai.session.id': crypto.randomUUID(),
        // azure looks up a city from the sender's address unless it is given one
        'ai.location.ip': '0.0.0.0',
      },
    }
  } catch { /* a connection string we can't read is the same as none */ }
}

// only pass names that are written in this repo. never a value from the feeds, a url, a file name or
// an error message: those can hold a customer, an order or a person.
export const track = (name, properties = {}, measurements = {}) => {
  if (!target) return
  const { iKey, url, tags } = target
  try {
    const event = {
      name: 'Microsoft.ApplicationInsights.Event',
      time: new Date().toISOString(),
      iKey,
      tags,
      data: { baseType: 'EventData', baseData: { ver: 2, name, properties, measurements } },
    }
    // no-cors with a text body needs no preflight, and keepalive lets it finish if the page closes
    fetch(url, {
      method: 'POST', body: JSON.stringify([event]), mode: 'no-cors', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
    }).catch(() => {})
  } catch { /* lost, on purpose */ }
}

// the browser never tells the page that it reused its own copy of a file. a file whose version is the
// one this browser got last time is one it could reuse, so that counts as a hit.
export const cacheResult = (file, version) => {
  if (!target || !version) return 'unknown'
  try {
    const key = `kpi-telemetry-${file}`
    const same = localStorage[key] === version
    localStorage[key] = version
    return same ? 'hit' : 'miss'
  } catch {
    return 'unknown'
  }
}
