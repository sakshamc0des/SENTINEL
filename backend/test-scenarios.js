const BASE_URL = 'http://localhost:4000/transactions'
const TEST_USER = 'u_test_scenario'

async function post(txn, label) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(txn),
  })
  const data = await res.json()
  console.log(`\n=== ${label} ===`)
  console.log('Risk score:', data.riskScore, '| Status:', data.status)
  console.log('Reasons:', data.fraudReasons?.length ? data.fraudReasons : '(none)')
  return data
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function run() {
  // Step 1: Build baseline history — 5 normal transactions for this user
  console.log('Building baseline history for', TEST_USER, '...')
  for (let i = 0; i < 5; i++) {
    await post({
      userId: TEST_USER,
      amount: 1000 + Math.floor(Math.random() * 500),
      location: 'Delhi, IN',
      lat: 28.6139,
      lon: 77.2090,
      deviceId: 'device_known_1',
      merchant: 'Amazon',
    }, `Baseline #${i + 1}`)
    await delay(300)
  }

  // Test 1: Normal transaction — should NOT be flagged
  await post({
    userId: TEST_USER,
    amount: 1200,
    location: 'Delhi, IN',
    lat: 28.6139,
    lon: 77.2090,
    deviceId: 'device_known_1',
    merchant: 'Zomato',
  }, 'TEST 1: Normal transaction (expect: low risk, no flags)')

  // Test 2: High-value — same location/device, huge amount
  await post({
    userId: TEST_USER,
    amount: 95000,
    location: 'Delhi, IN',
    lat: 28.6139,
    lon: 77.2090,
    deviceId: 'device_known_1',
    merchant: 'BestBuy',
  }, 'TEST 2: High-value transaction (expect: unusual amount flag)')

  // Test 3: Rapid transactions — fire several quickly
  console.log('\nFiring 4 rapid transactions...')
  for (let i = 0; i < 4; i++) {
    await post({
      userId: TEST_USER,
      amount: 1100,
      location: 'Delhi, IN',
      lat: 28.6139,
      lon: 77.2090,
      deviceId: 'device_known_1',
      merchant: 'Swiggy',
    }, `TEST 3: Rapid transaction #${i + 1} (expect: flag by #4)`)
    await delay(500)
  }

  // Test 4: Impossible travel — same user, far city, right after the above
  await post({
    userId: TEST_USER,
    amount: 1300,
    location: 'New York, US',
    lat: 40.7128,
    lon: -74.0060,
    deviceId: 'device_known_1',
    merchant: 'Uber',
  }, 'TEST 4: Impossible travel (expect: impossible travel flag)')

  // Test 5: New device — normal amount/location, unrecognized device
  await post({
    userId: TEST_USER,
    amount: 1150,
    location: 'Delhi, IN',
    lat: 28.6139,
    lon: 77.2090,
    deviceId: 'device_never_seen_before',
    merchant: 'Flipkart',
  }, 'TEST 5: New device (expect: new device flag)')

  // Test 6: Mixed — everything suspicious at once
  await post({
    userId: TEST_USER,
    amount: 99000,
    location: 'London, UK',
    lat: 51.5074,
    lon: -0.1278,
    deviceId: 'device_totally_unknown',
    merchant: 'BestBuy',
  }, 'TEST 6: Mixed/worst case (expect: multiple flags, high risk score)')

  console.log('\nAll scenario tests complete.')
}

run()