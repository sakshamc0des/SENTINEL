import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const CITIES = [
  { name: 'Delhi, IN', lat: 28.6139, lon: 77.2090 },
  { name: 'Mumbai, IN', lat: 19.0760, lon: 72.8777 },
  { name: 'Bengaluru, IN', lat: 12.9716, lon: 77.5946 },
  { name: 'New York, US', lat: 40.7128, lon: -74.0060 },
  { name: 'London, UK', lat: 51.5074, lon: -0.1278 },
]

const MERCHANTS = ['Amazon', 'Swiggy', 'Zomato', 'Flipkart', 'Uber', 'BestBuy']
const USERS = ['u_1001', 'u_1002', 'u_1003', 'u_1004', 'u_1005']
const __dirname = dirname(fileURLToPath(import.meta.url))

const csvPath = join(__dirname, '..', 'ml', 'creditcard.csv')
const apiUrl = process.env.BACKEND_URL || 'http://127.0.0.1:4000'
const ingestionKey = process.env.INGESTION_API_KEY
const csvRows = readFileSync(csvPath, 'utf8').trim().split('\n')
const csvHeaders = csvRows.shift().split(',')
const datasetRows = csvRows.map((row) => {
  const values = row.split(',')
  return Object.fromEntries(csvHeaders.map((header, index) => [header, Number(values[index])]))
})
const fraudRows = datasetRows.filter((row) => row.Class === 1)
const normalRows = datasetRows.filter((row) => row.Class === 0)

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
  if (suspicious) return Math.floor(Math.random() * 90000) + 10000
  return Math.floor(Math.random() * 4000) + 100
}

function generateTransaction() {
  const isSuspicious = Math.random() < 0.15
  const userId = randomFrom(USERS)
  const city = randomFrom(CITIES)

  let deviceId
  if (isSuspicious && Math.random() < 0.5) {
    deviceId = 'device_unknown_' + Math.floor(Math.random() * 1000)
  } else {
    deviceId = randomFrom(DEVICES_PER_USER[userId])
  }

  const datasetRow = randomFrom(isSuspicious ? fraudRows : normalRows)
  const mlFeatures = {
    Time: datasetRow.Time,
    ...Object.fromEntries(
      Array.from({ length: 28 }, (_, index) => [`V${index + 1}`, datasetRow[`V${index + 1}`]])
    ),
    Amount: 0,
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

async function sendTransaction() {
  const txn = generateTransaction()
  try {
    const response = await fetch(`${apiUrl}/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ingestionKey || '',
        'x-organization': 'Sentinel Demo',
      },
      body: JSON.stringify(txn),
    })
    const data = await response.json()
    const flag = data.riskScore > 0.5 ? '🔴' : data.riskScore > 0.25 ? '🟡' : '🟢'
    console.log(`${flag} ${txn.userId} | ₹${txn.amount} | ${txn.location} | risk: ${data.riskScore}`)
  } catch (err) {
    console.error('Failed to send transaction:', err.message)
  }
}

function scheduleNext() {
  const delay = Math.floor(Math.random() * 2000) + 1000 // 1-3 seconds
  setTimeout(async () => {
    await sendTransaction()
    scheduleNext()
  }, delay)
}

console.log(`Transaction generator started. Sending to ${apiUrl}/transactions...`)
scheduleNext()