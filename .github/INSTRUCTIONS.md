# K6 Script Instructions

## Overview

This document provides detailed instructions and documentation for the K6 performance testing scripts in this repository.

## first_k6_script.js - Basic Load Testing Script

### Purpose

The `first_k6_script.js` script is a beginner-friendly load testing example that demonstrates core K6 concepts including virtual users, load stages, performance checks, and thresholds.

### What the Script Does

This script simulates virtual users accessing a test URL with a staged load pattern:

1. **Ramps up** 10 users over 5 seconds
2. **Maintains** 10 users for 10 seconds  
3. **Ramps down** to 0 users over 5 seconds

### Key Configuration

#### Base URL

```javascript
const BASE_URL = __ENV.BASE_URL || 'https://test.k6.io';
```

- Default: `https://test.k6.io`
- Can be overridden with: `k6 run -e BASE_URL=https://your-url.com .\scripts\first_k6_script.js`

#### Load Stages

```javascript
stages: [
    { duration: '5s', target: 10 },  // ramp up to 10 users over 5 seconds
    { duration: '10s', target: 10 }, // stay at 10 users for 10 seconds
    { duration: '5s', target: 0 },   // ramp down to 0 users over 5 seconds
],
```

- **Total test duration**: 20 seconds
- **Peak concurrent users**: 10

#### Performance Threshold

```javascript
thresholds: {
    http_req_duration: ['p(95)<500'],
},
```

- **95% of requests** must complete in **less than 500 milliseconds**
- This is your performance gate - if threshold fails, the test is marked as failed

### How Virtual Users Work

Each virtual user (VU) executes the `default` function repeatedly during the test:

```javascript
export default function () {
    const response = http.get(BASE_URL);
    check(response, {
        'status is 200': (r) => r.status === 200,
    });
    sleep(1);
}
```

**What each VU does:**
1. Sends an HTTP GET request to the base URL
2. Validates that the response status is 200 (success)
3. Sleeps for 1 second before repeating

### Performance Checks

```javascript
check(response, {
    'status is 200': (r) => r.status === 200,
});
```

- Validates that the HTTP response status code is 200
- Acts as a simple pass/fail assertion
- Check results are included in the test summary

### How to Run

#### Basic execution
```powershell
k6 run .\scripts\first_k6_script.js
```

#### With custom URL
```powershell
k6 run -e BASE_URL=https://myapp.com .\scripts\first_k6_script.js
```

#### With HTML report generation (uncomment handleSummary in script)
```powershell
k6 run .\scripts\first_k6_script.js
```

### Understanding the Output

When the script runs, k6 displays metrics including:

- **http_reqs**: Total number of HTTP requests
- **http_req_duration**: Response time distribution
- **checks**: Pass/fail results for validations
- **vus**: Virtual users currently active
- **iterations**: Number of times the default function was called

### Key Learning Points

#### 1. Staged Load Testing
The script demonstrates how to gradually increase and decrease user load rather than jumping to peak immediately. This simulates realistic traffic patterns and helps identify where performance breaks down.

#### 2. Virtual User Simulation
Each VU is an independent thread-like entity that repeats its actions throughout the test. With 10 VUs, the script simulates 10 concurrent users.

#### 3. Performance Thresholds
The threshold `p(95)<500` means "95th percentile response time must be under 500ms". This ensures consistent performance, not just average performance.

#### 4. Realistic Pacing
The `sleep(1)` call adds a 1-second pause between requests per user. Without this, the test would be unrealistically aggressive.

#### 5. Response Validation
The `check` function validates that responses meet expectations. Failing checks don't stop the test but are recorded in results.

### Commented Features

The script includes commented-out HTML report generation:

```javascript
// export function handleSummary(data) {
//     return {
//         "report.html": htmlReport(data),
//     }
// }
```

Uncomment this to automatically generate an HTML report at `report.html` after test completion.

### Next Steps

To extend this script, consider:

1. **Adding more checks**: Validate response headers, body content, etc.
2. **Testing multiple endpoints**: Add different HTTP methods (POST, PUT, DELETE)
3. **Custom scenarios**: Different VU groups with different behaviors
4. **Parameterization**: Load test data from CSV or JSON files
5. **Ramp-up patterns**: Test different load progression strategies

### Troubleshooting

**Test threshold failed**: 95% of requests took longer than 500ms. Check:
- Is the target URL responding slowly?
- Are you hitting rate limits?
- Is the load too high for the system?

**Low check pass rate**: Validations are failing. Check:
- Is the base URL correct?
- Is the endpoint available?
- Are you testing the right resource?

**Out of memory**: The test is using too many VUs. Try:
- Reducing the number of VUs
- Reducing test duration
- Running on a more powerful machine
