import { pathToFileURL } from 'node:url'

const CITIES = [
  { name: 'Delhi, IN', lat: 28.6139, lon: 77.2090 },
  { name: 'Mumbai, IN', lat: 19.0760, lon: 72.8777 },
  { name: 'Bengaluru, IN', lat: 12.9716, lon: 77.5946 },
  { name: 'New York, US', lat: 40.7128, lon: -74.0060 },
  { name: 'London, UK', lat: 51.5074, lon: -0.1278 },
]

const MERCHANTS = ['Amazon', 'Swiggy', 'Zomato', 'Flipkart', 'Uber', 'BestBuy']
const USERS = ['u_1001', 'u_1002', 'u_1003', 'u_1004', 'u_1005']
const FRAUD_FEATURE_PROFILE = {
  V14: [-6.185, 2],
  V10: [-4.321, 2],
  V4: [3.89, 1.8],
  V12: [-5.021, 2],
  V17: [-6.147, 2.5],
  V3: [-4.63, 2.5],
  V11: [3.193, 1.8],
  V16: [-3.892, 2],
}
const DEVICES_PER_USER = {
  u_1001: ['device_a1', 'device_a2'],
  u_1002: ['device_b1'],
  u_1003: ['device_c1', 'device_c2'],
  u_1004: ['device_d1'],
  u_1005: ['device_e1'],
}

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomAmount(suspicious) {
  if (suspicious) return Math.floor(Math.random() * 15000) + 10000
  return Math.floor(Math.random() * 4000) + 100
}

function gaussianRandom() {
  const first = Math.max(Math.random(), Number.EPSILON)
  const second = Math.random()
  return Math.sqrt(-2 * Math.log(first)) * Math.cos(2 * Math.PI * second)
}

export function generateTransaction({ suspicious = Math.random() < 0.15 } = {}) {
  const isSuspicious = suspicious
  const userId = randomFrom(USERS)
  const city = randomFrom(CITIES)

  let deviceId
  if (isSuspicious && Math.random() < 0.5) {
    deviceId = 'device_unknown_' + Math.floor(Math.random() * 1000)
  } else {
    deviceId = randomFrom(DEVICES_PER_USER[userId])
  }

  const mlFeatures = {
    Time: Math.floor(Math.random() * 172800),
    ...Object.fromEntries(Array.from({ length: 28 }, (_, index) => [`V${index + 1}`, gaussianRandom()])),
    Amount: 0,
  }
  if (isSuspicious) {
    for (const [feature, [center, spread]] of Object.entries(FRAUD_FEATURE_PROFILE)) {
      mlFeatures[feature] = center + gaussianRandom() * spread
    }
  }

  return {
    userId,
    amount: randomAmount(isSuspicious),
    location: city.name,
    lat: city.lat,
    lon: city.lon,
    deviceId,
    merchant: randomFrom(MERCHANTS),
    mlFeatures,
  }
}

async function sendTransaction(txn, { apiUrl, ingestionKey }) {
  try {
    const response = await fetch(`${apiUrl}/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ingestionKey || '',
      },
      body: JSON.stringify({ ...txn, demoGenerated: true }),
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || `API returned ${response.status}`)
    const flag = data.riskScore > 0.5 ? '🔴' : data.riskScore > 0.25 ? '🟡' : '🟢'
    console.log(`${flag} ${txn.userId} | ₹${txn.amount} | ${txn.location} | risk: ${data.riskScore}`)
    return data
  } catch (err) {
    console.error('Failed to send transaction:', err.message)
    return null
  }
}

export function startGenerator({
  apiUrl = process.env.BACKEND_URL || 'http://127.0.0.1:4000',
  ingestionKey = process.env.INGESTION_API_KEY,
  organization = process.env.INGESTION_ORGANIZATION || 'Sentinel Demo',
  onTransaction = () => {},
  onComplete = () => {},
  onError = () => {},
  deliverTransaction = (transaction, options) => sendTransaction(transaction, options),
  maxTransactions = Infinity,
} = {}) {
  let stopped = false
  let timeout
  let sent = 0

  function scheduleNext() {
    if (stopped) return
    if (sent >= maxTransactions) {
      stopped = true
      onComplete()
      return
    }
    const delay = Math.floor(Math.random() * 2000) + 1000
    timeout = setTimeout(async () => {
      try {
        const transaction = await deliverTransaction(generateTransaction(), { apiUrl, ingestionKey, organization })
        if (!transaction) throw new Error('Transaction delivery failed')
        sent += 1
        onTransaction(transaction)
        scheduleNext()
      } catch (error) {
        stopped = true
        onError(error)
        onComplete()
      }
    }, delay)
  }

  scheduleNext()
  return {
    stop() {
      stopped = true
      clearTimeout(timeout)
    },
    get sent() {
      return sent
    },
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const apiUrl = process.env.BACKEND_URL || 'http://127.0.0.1:4000'
  if (!process.env.INGESTION_API_KEY) {
    throw new Error('INGESTION_API_KEY is required to run the transaction generator')
  }
  console.log(`Transaction generator started. Sending to ${apiUrl}/transactions...`)
  startGenerator({ apiUrl })
}